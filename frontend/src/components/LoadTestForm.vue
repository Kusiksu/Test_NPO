<template>
  <div class="load-test-container">
    <div class="form-card">
      <h2>Параметры теста</h2>
      <form @submit.prevent="startLoadTest" class="form">
        <div class="form-group">
          <label for="requestsCount">Количество запросов:</label>
          <input
            id="requestsCount"
            v-model.number="requestsCount"
            type="number"
            min="1"
            required
            :disabled="isRunning"
            class="input"
          />
        </div>

        <div class="form-group">
          <label for="delayMs">Задержка между запросами (мс):</label>
          <input
            id="delayMs"
            v-model.number="delayMs"
            type="number"
            min="0"
            required
            :disabled="isRunning"
            class="input"
          />
        </div>

        <div class="form-group">
          <label>
            <input
              type="checkbox"
              v-model="parallelMode"
              :disabled="isRunning"
            />
            Параллельные запросы
          </label>
        </div>

        <button
          type="submit"
          :disabled="isRunning"
          class="btn btn-primary"
        >
          {{ isRunning ? 'Тест выполняется...' : 'Старт нагрузочного теста' }}
        </button>

        <button
          v-if="isRunning"
          type="button"
          @click="stopTest"
          class="btn btn-danger"
        >
          Остановить
        </button>
      </form>
    </div>

    <div v-if="stats.totalSent > 0" class="stats-card">
      <h2>Статистика</h2>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-label">Отправлено запросов:</div>
          <div class="stat-value">{{ stats.totalSent }}</div>
        </div>

        <div class="stat-item stat-success">
          <div class="stat-label">Успешно:</div>
          <div class="stat-value">{{ stats.successful }}</div>
        </div>

        <div class="stat-item stat-error">
          <div class="stat-label">Ошибок:</div>
          <div class="stat-value">{{ stats.failed }}</div>
        </div>

        <div class="stat-item">
          <div class="stat-label">Время выполнения:</div>
          <div class="stat-value">{{ elapsedTime }}</div>
        </div>
      </div>

      <div class="progress-bar">
        <div
          class="progress-fill"
          :style="{ width: progressPercentage + '%' }"
        ></div>
      </div>
      <div class="progress-text">
        Прогресс: {{ progressPercentage.toFixed(1) }}%
      </div>
    </div>

    <div v-if="stats.failed > 0 && lastError" class="error-card">
      <h3>Последняя ошибка:</h3>
      <pre>{{ lastError }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';
import { loadTestService } from '../services/loadTestService';

const requestsCount = ref(10);
const delayMs = ref(100);
const parallelMode = ref(false);
const isRunning = ref(false);
const shouldStop = ref(false);

const stats = ref({
  totalSent: 0,
  successful: 0,
  failed: 0,
  startTime: null,
});

const lastError = ref(null);
let intervalId = null;

const elapsedTime = computed(() => {
  if (!stats.value.startTime) return '0.00s';
  const elapsed = (Date.now() - stats.value.startTime) / 1000;
  return `${elapsed.toFixed(2)}s`;
});

const progressPercentage = computed(() => {
  if (requestsCount.value === 0) return 0;
  return (stats.value.totalSent / requestsCount.value) * 100;
});

const startLoadTest = async () => {
  // Сброс статистики
  stats.value = {
    totalSent: 0,
    successful: 0,
    failed: 0,
    startTime: Date.now(),
  };
  lastError.value = null;
  isRunning.value = true;
  shouldStop.value = false;

  if (parallelMode.value) {
    // Параллельные запросы
    await runParallelRequests();
  } else {
    // Последовательные запросы с задержкой
    await runSequentialRequests();
  }

  isRunning.value = false;
};

const runSequentialRequests = async () => {
  for (let i = 0; i < requestsCount.value; i++) {
    if (shouldStop.value) break;

    try {
      await loadTestService.fetchItems();
      stats.value.successful++;
    } catch (error) {
      stats.value.failed++;
      lastError.value = error.message || 'Неизвестная ошибка';
    } finally {
      stats.value.totalSent++;
    }

    // Задержка между запросами (кроме последнего)
    if (i < requestsCount.value - 1 && delayMs.value > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs.value));
    }
  }
};

const runParallelRequests = async () => {
  const promises = [];
  
  for (let i = 0; i < requestsCount.value; i++) {
    if (shouldStop.value) break;

    const promise = loadTestService
      .fetchItems()
      .then(() => {
        if (!shouldStop.value) {
          stats.value.successful++;
        }
      })
      .catch((error) => {
        if (!shouldStop.value) {
          stats.value.failed++;
          lastError.value = error.message || 'Неизвестная ошибка';
        }
      })
      .finally(() => {
        if (!shouldStop.value) {
          stats.value.totalSent++;
        }
      });

    promises.push(promise);

    // Задержка перед следующим запросом
    if (i < requestsCount.value - 1 && delayMs.value > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs.value));
    }
  }

  await Promise.allSettled(promises);
};

const stopTest = () => {
  shouldStop.value = true;
  isRunning.value = false;
};

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
  }
});
</script>

<style scoped>
.load-test-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-card,
.stats-card,
.error-card {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.form-card h2,
.stats-card h2 {
  margin-bottom: 20px;
  color: #333;
  font-size: 1.5rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 600;
  color: #555;
  font-size: 0.9rem;
}

.input {
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.input:focus {
  outline: none;
  border-color: #667eea;
}

.input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-danger {
  background: #e74c3c;
  color: white;
  margin-top: 10px;
}

.btn-danger:hover {
  background: #c0392b;
  transform: translateY(-2px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-item {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  text-align: center;
}

.stat-item.stat-success {
  background: #d4edda;
  border: 2px solid #28a745;
}

.stat-item.stat-error {
  background: #f8d7da;
  border: 2px solid #dc3545;
}

.stat-label {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #333;
}

.progress-bar {
  width: 100%;
  height: 30px;
  background: #e0e0e0;
  border-radius: 15px;
  overflow: hidden;
  margin-top: 20px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
}

.progress-text {
  text-align: center;
  margin-top: 10px;
  font-weight: 600;
  color: #555;
}

.error-card {
  background: #fff3cd;
  border: 2px solid #ffc107;
}

.error-card h3 {
  color: #856404;
  margin-bottom: 10px;
}

.error-card pre {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  overflow-x: auto;
  color: #721c24;
  font-size: 0.9rem;
}
</style>

