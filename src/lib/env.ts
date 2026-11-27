// 读取 Vite 在构建时注入的环境变量。没配就立刻抛错，避免请求发出去才发现地址是空的。
function required(name: keyof ImportMetaEnv): string {
    const value = import.meta.env[name]
    if (!value) {
      throw new Error(`Missing environment variable: ${name}`)
    }
    return value
  }
  
// 业务代码从这里拿配置，不要直接读 import.meta.env。
export const env = {
    // 接口根地址，对应 .env 里的 VITE_API_BASE_URL。
    apiBaseUrl: required('VITE_API_BASE_URL'),
  }