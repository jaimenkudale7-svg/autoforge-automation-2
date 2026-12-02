export default function Header() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center font-bold text-primary-foreground text-lg">
            A
          </div>
          <div>
            <h1 className="font-semibold text-lg tracking-tight">AutoForge</h1>
            <p className="text-xs text-muted-foreground -mt-0.5">Internal automation · API keys &amp; OAuth only</p>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">No passwords · No 2FA codes · Ever</div>
      </div>
    </header>
  );
}
