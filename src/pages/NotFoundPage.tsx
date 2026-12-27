import { href } from '../app/router';
import { useDocumentTitle } from '../app/useDocumentTitle';
import { Mascot } from '../components/mascot/Mascot';
import { useLocale, type Localized } from '../i18n';

const HEADING: Localized = { en: 'Page not found', zh: '页面不存在' };
const MESSAGE: Localized = {
  en: "Mimi looked everywhere but couldn't find this page. Let's head back and keep learning!",
  zh: '咪咪找遍了也没找到这一页。我们回去继续学习吧！',
};
const HOME: Localized = { en: 'Back to home', zh: '回到首页' };

export function NotFoundPage() {
  const { t } = useLocale();
  useDocumentTitle(HEADING);
  return (
    <main className="mx-auto flex w-full max-w-content flex-col items-center gap-4 p-6 text-center">
      <Mascot mood="oops" size={128} />
      <h1 className="text-2xl font-bold">{t(HEADING)}</h1>
      <p className="text-lg">{t(MESSAGE)}</p>
      <a href={href({ name: 'home' })} className="btn btn-primary">
        {t(HOME)}
      </a>
    </main>
  );
}
