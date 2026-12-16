import { usePageMeta } from '@/lib/usePageMeta';
import { PAGE_META } from '@/data/pageMeta';
import PrivacyNotice from '@/components/PrivacyNotice';

export { PRIVACY_UPDATED } from '@/components/PrivacyNotice';
export const PRIVACY_TITLE = PAGE_META['/privacy'].title;
export const PRIVACY_DESCRIPTION = PAGE_META['/privacy'].description;

/** Old links and sent emails still land here; it shows the same short notice as the footer. */
export default function Privacy() {
  usePageMeta(PRIVACY_TITLE, PRIVACY_DESCRIPTION);
  return (
    <div className="max-w-2xl mx-auto px-5 py-10 md:py-14">
      <h1 className="kicker mb-3">Privacy</h1>
      <PrivacyNotice />
    </div>
  );
}
