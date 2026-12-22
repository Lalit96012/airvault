import { useState } from 'react';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';

export default function Home() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const close = () => setOpen(false);

  return (
    <main className="py-12">
      <h1 className="text-4xl font-semibold">AirVault</h1>
      <p className="mt-2 max-w-xl">HVAC spare parts for licensed Australian tradespeople.</p>
      <section className="mt-10 max-w-md space-y-4">
        <h2 className="text-xl font-semibold">Shared components</h2>
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={email && !email.includes('@') ? 'Enter an email address that includes @.' : undefined}
        />
        <div className="flex gap-3">
          <Button onClick={() => setOpen(true)}>Open modal</Button>
          <Button variant="secondary" to="/contact">Contact us</Button>
        </div>
      </section>
      <Modal open={open} onClose={close} title="Example modal">
        <p>Press Escape, click outside, or use the close button.</p>
        <Button className="mt-4" onClick={close}>Got it</Button>
      </Modal>
    </main>
  );
}
