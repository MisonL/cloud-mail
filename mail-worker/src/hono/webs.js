import app from './hono';
import '../security/security'

import '../api/email-api';
import '../api/user-api';
import '../api/login-api';
import '../api/setting-api';
import '../api/account-api';
import '../api/star-api';
import '../api/test-api';
import '../api/r2-api';
// 本地硬化：本部署不启用发信，Resend 回调 /webhooks 免登录且不校验签名，
// 任何匿名者猜到 email_id 就能翻转邮件投递状态。改为不注册。
// import '../api/resend-api';
import '../api/user-api';
import '../api/my-api';
import '../api/role-api'
import '../api/all-email-api'
// 本地硬化：不注册 /init/:secret（该路由在 security 的免登录白名单里，
// 匿名调用者只要猜到 jwt_secret 就能触发建表、重置管理员密码并刷新缓存）。
// import '../api/init-api'
import '../api/analysis-api'
import '../api/reg-key-api'
// 本地硬化：本部署只用收信，不启用 /public/genToken 等对外接口。
// genToken 免登录且不做失败计数，等于给管理员口令开了一个不限流的爆破入口。
// import '../api/public-api'
import '../api/telegram-api'
// 本地硬化：/oauth 整段在前端免登录白名单里，而 PUT /oauth/bindUser 只采信请求体
// 的 oauthUserId，任何人都能把尚未绑定的三方身份绑到自己注册的邮箱上；OAuth 注册
// 支路还会绕过“关闭注册”开关与 Turnstile。本部署没有配置任何三方 OAuth 应用
// （setting 表里三个 client_id 均为空），改为不注册；将来要启用需先按“服务端签发的
// 一次性 pending-bind 令牌”改造 bindUser。
// import '../api/oauth-api'
export default app;
