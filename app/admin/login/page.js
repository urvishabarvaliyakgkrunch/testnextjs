import LoginForm from "./LoginForm";

export const metadata = { title: "Admin Login" };

export default function Page() {
  return (
    <main className="wrap">
      <h1>Admin Login</h1>
      <LoginForm />
    </main>
  );
}
