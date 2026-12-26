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
import '../api/resend-api';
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
import '../api/oauth-api'
export default app;
