<script lang="ts" setup>
import { ref } from 'vue';

const targetPath = ref('Downloads/feishu');
const fileCount = ref(5);
const isDownloading = ref(false);
const downloadStatus = ref('');

// 开始下载
async function startDownload() {
  if (isDownloading.value) return;
  
  isDownloading.value = true;
  downloadStatus.value = '正在准备下载...';
  
  try {
    const response = await browser.runtime.sendMessage({
      action: 'startDownload',
      targetPath: targetPath.value,
      fileCount: fileCount.value
    });
    
    if (response.success) {
      downloadStatus.value = `成功下载 ${fileCount.value} 个文件到 ${targetPath.value}`;
    } else {
      downloadStatus.value = '下载失败';
    }
  } catch (error) {
    console.error('下载错误:', error);
    // downloadStatus.value = '下载过程中出现错误';
  } finally {
    isDownloading.value = false;
  }
}

// 重置状态
function reset() {
  downloadStatus.value = '';
  targetPath.value = 'Downloads/feishu';
  fileCount.value = 5;
}
</script>

<template>
  <div class="download-container">
    <h1>批量文件下载工具</h1>
    
    <div class="form-group">
      <label for="targetPath">目标路径:</label>
      <div class="path-input-group">
        <input 
          id="targetPath"
          v-model="targetPath" 
          type="text" 
          placeholder="Downloads/feishu"
          :disabled="isDownloading"
          readonly
        />
      </div>
      <small>文件将下载到固定路径: Downloads/feishu</small>
    </div>
    
    <div class="form-group">
      <label for="fileCount">文件数量:</label>
      <input 
        id="fileCount"
        v-model.number="fileCount" 
        type="number" 
        min="1" 
        max="100"
        :disabled="isDownloading"
      />
    </div>
    
    <div class="button-group">
      <button 
        @click="startDownload" 
        :disabled="isDownloading || !targetPath"
        class="download-btn"
      >
        {{ isDownloading ? '下载中...' : '开始下载' }}
      </button>
      
      <button 
        @click="reset" 
        :disabled="isDownloading"
        class="reset-btn"
      >
        重置
      </button>
    </div>
    
    
     
  </div>
</template>

<style scoped>
.download-container {
  padding: 20px;
  max-width: 400px;
  min-width: 350px;
}

h1 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 18px;
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #34495e;
}

.path-input-group {
  display: flex;
  gap: 8px;
}

.path-input-group input {
  flex: 1;
}

input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 5px rgba(52, 152, 219, 0.3);
}

input:disabled {
  background-color: #f5f5f5;
  color: #999;
}

input[readonly] {
  background-color: #f8f9fa;
  cursor: default;
}



small {
  display: block;
  margin-top: 5px;
  color: #7f8c8d;
  font-size: 12px;
}

.button-group {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

button {
  flex: 1;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.download-btn {
  background-color: #3498db;
  color: white;
}

.download-btn:hover:not(:disabled) {
  background-color: #2980b9;
}

.download-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.reset-btn {
  background-color: #95a5a6;
  color: white;
}

.reset-btn:hover:not(:disabled) {
  background-color: #7f8c8d;
}

.reset-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.status {
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 15px;
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status.error {
  background-color: #f8d7da;
  color: #721c24;
  border-color: #f5c6cb;
}

.info {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 4px;
  border-left: 4px solid #3498db;
}

.info h3 {
  margin: 0 0 10px 0;
  color: #2c3e50;
  font-size: 14px;
}

.info ul {
  margin: 0;
  padding-left: 20px;
}

.info li {
  margin-bottom: 5px;
  color: #5a6c7d;
  font-size: 12px;
}
</style>
