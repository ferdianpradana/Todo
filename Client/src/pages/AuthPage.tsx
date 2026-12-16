import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useLogin, useRegister } from '../api/queries';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/Field';
import { ApiError } from '../lib/api';
import { getToken } from '../lib/auth';

/** Satu komponen untuk /login dan /register. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();
  const register = useRegister();
  const mutation = isRegister ? register : login;
  const navigate = useNavigate();

  if (getToken()) return <Navigate to="/projects" replace />;

  const error = mutation.error instanceof ApiError ? mutation.error : null;
  const fieldErrors = error?.details.length ? error : null;

  function submit(e: FormEvent) {
    e.preventDefault();
    const body = isRegister ? { email, password, ...(name.trim() ? { name: name.trim() } : {}) } : { email, password };
    mutation.mutate(body, { onSuccess: () => void navigate('/projects', { replace: true }) });
  }

  return (
    <div className="flex min-h-dvh items-start justify-center px-4 pt-[15vh]">
      <div className="w-full max-w-[340px]">
        <h1 className="text-xl font-semibold tracking-tight">{isRegister ? 'Buat akun' : 'Masuk'}</h1>
        <p className="mt-1 text-sm text-muted">
          {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-medium text-accent underline-offset-2 hover:underline"
            onClick={() => mutation.reset()}
          >
            {isRegister ? 'Masuk' : 'Daftar'}
          </Link>
        </p>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
          {error && !fieldErrors && (
            <p role="alert" className="rounded-[5px] bg-danger-soft px-3 py-2 text-sm text-danger">
              {error.status === 401 ? 'Email atau password salah.' : error.status === 409 ? 'Email sudah terdaftar.' : error.message}
            </p>
          )}
          {isRegister && (
            <Field label="Nama" hint="Opsional" error={fieldErrors?.field('name')}>
              {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
            </Field>
          )}
          <Field label="Email" error={fieldErrors?.field('email')}>
            {(p) => (
              <Input
                {...p}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
                required
              />
            )}
          </Field>
          <Field
            label="Password"
            hint={isRegister ? 'Minimal 8 karakter' : undefined}
            error={fieldErrors?.field('password')}
          >
            {(p) => (
              <Input
                {...p}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
              />
            )}
          </Field>
          <Button type="submit" variant="primary" className="mt-1 w-full" disabled={mutation.isPending}>
            {mutation.isPending ? 'Memproses…' : isRegister ? 'Buat akun' : 'Masuk'}
          </Button>
        </form>
      </div>
    </div>
  );
}
