// Файлы из public: в демо сайт живёт в подпапке
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
