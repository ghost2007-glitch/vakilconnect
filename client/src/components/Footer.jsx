export default function Footer() {
  return (
    <footer className="bg-light-primary text-light-on-primary border-t border-gold">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="font-headline text-title-lg text-light-on-primary">VakilConnect</span>
          <span className="text-light-on-primary-container text-body-sm">
            · Bar-Verified Legal Consultations
          </span>
        </div>
        <p className="text-body-sm text-light-on-primary-container">Demo project. Not legal advice.</p>
      </div>
    </footer>
  );
}
