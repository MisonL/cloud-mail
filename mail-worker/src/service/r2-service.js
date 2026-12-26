import s3Service from './s3-service';
import settingService from './setting-service';
import kvObjService from './kv-obj-service';
import { publicFileHeaders } from '../utils/att-headers';
import constant from '../const/constant';

const r2Service = {

	// 本地硬化：toObjResp 只服务于免登录的公开读路径（/oss/*、/static/*、/attachments/*）。
	// 上游把整份 setting 行（含 secretKey、resendTokens、s3 密钥、tgBotToken、三方
	// OAuth client_secret、webhook_secret）与会话缓存写在同一个 KV 命名空间里，键名
	// 可预测（setting:、auth-uid:<userId>、public_key:），而 /oss/<key> 会把 URL 尾巴
	// 原样当存储键，等于匿名可读任意键。这里把可读键收敛到应用自己生成的两类前缀，
	// 其余键一律按不存在处理。鉴权后的内部读取走 getObj，不受此限制。
	isPublicReadKey(key) {

		if (typeof key !== 'string' || key.length === 0) {
			return false;
		}

		if (key.startsWith('/') || key.includes('..') || key.includes('\\')) {
			return false;
		}

		return key.startsWith(constant.ATTACHMENT_PREFIX)
			|| key.startsWith(constant.BACKGROUND_PREFIX);
	},

	async storageType(c) {

		const setting = await settingService.query(c);
		const { bucket, endpoint, s3AccessKey, s3SecretKey } = setting;

		if (!!(bucket && endpoint && s3AccessKey && s3SecretKey)) {
			return 'S3';
		}

		if (c.env.r2) {
			return 'R2';
		}

		return 'KV';
	},

	async putObj(c, key, content, metadata) {

		const storageType = await this.storageType(c);

		if (storageType === 'KV') {
			await kvObjService.putObj(c, key, content, metadata);
		}

		if (storageType === 'R2') {
			await c.env.r2.put(key, content, {
				httpMetadata: { ...metadata }
			});
		}

		if (storageType === 'S3') {
			await s3Service.putObj(c, key, content, metadata);
		}

	},

	async getObj(c, key) {
		const storageType = await this.storageType(c);

		if (storageType === 'KV') {
			return await kvObjService.getObj(c, key);
		}

		if (storageType === 'R2') {
			return await c.env.r2.get(key);
		}

		if (storageType === 'S3') {
			return await s3Service.getObj(c, key);
		}
	},

	/**
	 * Always returns a Response (or null if missing) so HTTP handlers
	 * can serve KV / R2 / S3 the same way.
	 */
	async toObjResp(c, key) {
		if (!this.isPublicReadKey(key)) {
			return null;
		}
		try {
			const storageType = await this.storageType(c);

			if (storageType === 'KV') {
				return await kvObjService.getObj(c, key);
			}

			if (storageType === 'R2') {
				const obj = await c.env.r2.get(key);
				if (!obj) {
					return null;
				}
				return new Response(obj.body, {
					headers: publicFileHeaders({
						contentType: obj.httpMetadata?.contentType,
						contentDisposition: obj.httpMetadata?.contentDisposition
					})
				});
			}

			if (storageType === 'S3') {
				return await s3Service.getObj(c, key);
			}

			return null;
		} catch (e) {
			const status = e?.$metadata?.httpStatusCode;
			const code = e?.name || e?.Code || e?.code;
			if (status === 404 || code === 'NoSuchKey' || code === 'NotFound') {
				return null;
			}
			throw e;
		}
	},

	async delete(c, key) {

		const storageType = await this.storageType(c);

		if (storageType === 'KV') {
			await kvObjService.deleteObj(c, key);
		}

		if (storageType === 'R2') {
			await c.env.r2.delete(key);
		}

		if (storageType === 'S3'){
			await s3Service.deleteObj(c, key);
		}

	}

};
export default r2Service;
