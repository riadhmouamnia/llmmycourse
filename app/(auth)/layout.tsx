export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50">
      <div className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">llmmycourse</h1>
          <p className="text-muted-foreground">
            AI-powered course companion platform
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
