import { PasswordForm, ProfileDetailsForm } from '@/components/account/SettingsForms';
import { requireBuyer } from '@/lib/session';
import { formatDate } from '@/lib/format';
import { PAGE_CAPTION, PAGE_HEADER, PAGE_TITLE, SECTION_TITLE } from '@/lib/ui';

export const metadata = { title: 'Account settings' };

export default async function SettingsPage() {
  const buyer = await requireBuyer('/profile/settings');

  return (
    <div className="flex flex-col gap-10">
      <header className={PAGE_HEADER}>
        <p className="eyebrow text-brass">Account</p>
        <h1 className={`mt-4 ${PAGE_TITLE}`}>Account settings</h1>
        <p className={PAGE_CAPTION}>
          {buyer.email} · member since {formatDate(buyer.createdAt)}
        </p>
      </header>

      <section>
        <h2 className={SECTION_TITLE}>Your details</h2>
        <div className="mt-5 max-w-md">
          <ProfileDetailsForm buyer={buyer} />
        </div>
      </section>

      <section className="border-t border-line pt-8">
        <h2 className={SECTION_TITLE}>Password</h2>
        <div className="mt-5 max-w-md">
          <PasswordForm />
        </div>
      </section>
    </div>
  );
}
