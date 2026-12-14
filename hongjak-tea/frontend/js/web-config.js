export function validateWebConfig(config) {
  const required = ['apiKey', 'projectId', 'authDomain', 'appId'];
  const allowed = [...required, 'storageBucket', 'messagingSenderId',
    'measurementId', 'databaseURL'];
  if (!config || Object.entries(config).some(([k,v]) =>
    !allowed.includes(k) || typeof v !== 'string')) {
    throw Error('Firebase 웹 앱 공개 설정만 입력하세요.');
  }
  const missing = required.filter(key => !config[key]?.trim());
  if (missing.length) throw Error('Firebase 설정 누락 — ' + missing.join(', '));
  if (config.projectId !== 'hongjak' || !/^1:\d+:web:[a-z0-9]+$/i.test(config.appId)) {
    throw Error('hongjak 프로젝트의 웹 앱 설정을 확인하세요.');
  }
}
