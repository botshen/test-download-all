import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    permissions: [
      "downloads",
      "storage",
      "activeTab"
    ],
    // 添加host权限以便生成和下载文件
    host_permissions: [
      "<all_urls>"
    ],
  },
});
