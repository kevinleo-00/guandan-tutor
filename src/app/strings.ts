import type { Localized } from '../i18n';

/** The app name: header logo and the `document.title` suffix. */
export const APP_NAME: Localized = { en: 'Guandan Tutor', zh: '掼蛋入门' };

export const NAV_LABEL: Localized = { en: 'Main', zh: '主导航' };
export const NAV_LESSONS: Localized = { en: 'Lessons', zh: '课程' };
export const NAV_PRACTICE: Localized = { en: 'Practice', zh: '练习' };
export const NAV_GLOSSARY: Localized = { en: 'Glossary', zh: '术语表' };

export const LANGUAGE_LABEL: Localized = { en: 'Language', zh: '语言' };

export const SKIP_TO_CONTENT: Localized = { en: 'Skip to content', zh: '跳到正文' };
export const LOADING: Localized = { en: 'Loading...', zh: '加载中...' };

// Error boundary: both languages are shown at once because the locale itself may be what broke.
export const ERROR_TITLE: Localized = { en: 'Something went wrong', zh: '出错了' };
export const ERROR_BODY: Localized = {
  en: 'Please reload the page to try again.',
  zh: '请重新加载页面再试一次。',
};
export const RELOAD: Localized = { en: 'Reload', zh: '重新加载' };
