export function getHealthStatus() {
  return {
    status: 'ok',
    service: 'shri-sai-baba-api',
    timestamp: new Date().toISOString(),
  }
}
