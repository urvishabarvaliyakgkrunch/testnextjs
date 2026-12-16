import Link from "next/link";
import ContactForm from "@/components/ContactForm";

export default function Home() {
  return (
    <main className="wrap">
      <h1>Contact Us</h1>
      <p>Fill in the form - your message will be saved and emailed.</p>
      <ContactForm />
      <p><Link href="/submissions">View submissions →</Link></p>
    </main>
  );
}
