import React, { useState, useEffect, useRef } from 'react';
import {
  Eye,
  EyeOff,
  AlertCircle,
  Lock,
  User,
  Package,
  Layers,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { loginWithMicrosoftRedirect, initializeMsal } from '../services/authConfig';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMicrosoftLoading, setIsMicrosoftLoading] = useState(false);
  const [entraNotice, setEntraNotice] = useState('');

  const hasProcessedRef = useRef(false);

  useEffect(() => {
    if (hasProcessedRef.current) return;

    const processRedirect = async () => {
      try {
        const response = await initializeMsal();

        if (response && response.account) {
          if (hasProcessedRef.current) return;
          hasProcessedRef.current = true;
          setIsMicrosoftLoading(true);
          setError('');
          setEntraNotice('');

          if (typeof window !== 'undefined' && window.history) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }

          const account = response.account;
          const email = (
            account.username ||
            account.idTokenClaims?.email ||
            account.idTokenClaims?.preferred_username ||
            ''
          ).toLowerCase().trim();

          const name = account.name || account.idTokenClaims?.name || email.split('@')[0];
          const entraId = account.localAccountId || account.homeAccountId;

          const res = await fetch('/api/auth/entra', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              name,
              username: email.split('@')[0],
              entraId
            })
          });

          const text = await res.text();
          let data = {};
          try {
            data = JSON.parse(text);
          } catch (_) {
            throw new Error('O servidor backend não respondeu com dados válidos. Certifique-se de que a API está ativa.');
          }

          if (!res.ok) {
            throw new Error(data.error || 'Falha ao autenticar com Microsoft Entra ID.');
          }

          if (data.pendingApproval) {
            setEntraNotice(data.message);
            return;
          }

          onLoginSuccess(data);
        }
      } catch (err) {
        console.error('Erro no processamento do login Entra ID:', err);
        setError(err.message || 'Erro ao autenticar com a Microsoft.');
      } finally {
        setIsMicrosoftLoading(false);
      }
    };

    processRedirect();
  }, [onLoginSuccess]);

  const handleMicrosoftLogin = async () => {
    setIsMicrosoftLoading(true);
    setError('');
    setEntraNotice('');

    try {
      await loginWithMicrosoftRedirect();
    } catch (err) {
      setError(err.message || 'Erro ao iniciar autenticação com Microsoft Entra ID.');
      setIsMicrosoftLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Informe seu usuário/e-mail e senha de acesso.');
      return;
    }

    setIsLoading(true);
    setError('');
    setEntraNotice('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'Credenciais inválidas.');
      }

      onLoginSuccess(data);
    } catch (err) {
      setError(err.message || 'Erro ao autenticar. Verifique seu usuário e senha.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-split-root">
      {/* Lado Esquerdo: Identidade & Proposta de Valor */}
      <aside className="login-split-brand">
        <div className="login-split-brand-inner">
          <div className="login-split-logo">
            <img
              src="/trynova_logo_white.png"
              alt="Trynova"
              style={{
                height: '46px',
                objectFit: 'contain',
                mixBlendMode: 'screen'
              }}
            />
          </div>

          <div className="login-split-hero">
            <span className="login-split-pill">Gestão de Patrimônio & Estoque</span>
            <h1>Controle completo dos seus ativos corporativos.</h1>
            <p>
              Centralize inventário, disponibilidade em estoque, custódia de colaboradores e manutenções em um único painel.
            </p>
          </div>

          <div className="login-split-features">
            <div className="login-feature-item">
              <div className="login-feature-icon"><Package size={18} /></div>
              <div>
                <strong>Inventário Rastreável</strong>
                <span>Tags, números de série, localização e histórico em tempo real.</span>
              </div>
            </div>

            <div className="login-feature-item">
              <div className="login-feature-icon"><Layers size={18} /></div>
              <div>
                <strong>Estoque Inteligente</strong>
                <span>Controle por categoria com alertas automáticos de reposição.</span>
              </div>
            </div>

            <div className="login-feature-item">
              <div className="login-feature-icon"><ShieldCheck size={18} /></div>
              <div>
                <strong>Custódia & Termos PDF</strong>
                <span>Entrega direta para colaboradores com emissão de termos.</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Lado Direito: Formulário de Autenticação */}
      <main className="login-split-form-area">
        <div className="login-split-form-box">
          <div className="login-mobile-brand">
            <img
              src="/trynova_logo.png"
              alt="Trynova"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>

          <div className="login-form-header">
            <h2>Acessar painel</h2>
            <p>Entre com sua conta Microsoft corporativa ou credenciais locais.</p>
          </div>

          {entraNotice && (
            <div className="login-notice-box" role="status">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.2rem' }}>Aguardando Aprovação</strong>
                  <span>{entraNotice}</span>
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ border: 'none', cursor: 'pointer', fontSize: '1.1rem', lineHeight: 1 }}
                  onClick={() => setEntraNotice('')}
                >
                  &times;
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="login-error-box" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            className="btn-microsoft-sso"
            onClick={handleMicrosoftLogin}
            disabled={isLoading || isMicrosoftLoading}
          >
            {isMicrosoftLoading ? (
              <span>Conectando com a Microsoft...</span>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="10.5" height="10.5" fill="#F25022" />
                  <rect x="12.5" width="10.5" height="10.5" fill="#7FBA00" />
                  <rect y="12.5" width="10.5" height="10.5" fill="#00A4EF" />
                  <rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#FFB900" />
                </svg>
                <span>Continuar com Microsoft Entra ID</span>
              </>
            )}
          </button>

          <div className="login-divider">
            <span>ou entre com usuário</span>
          </div>

          <form className="login-form-clean" onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">Usuário ou E-mail</label>
              <div style={{ position: 'relative' }}>
                <User
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '0.8rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-light)'
                  }}
                />
                <input
                  id="username"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '2.35rem', height: '40px' }}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="usuario@trynova.com.br"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Senha</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '0.8rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-light)'
                  }}
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: '2.35rem', paddingRight: '2.5rem', height: '40px' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  style={{
                    position: 'absolute',
                    right: '0.65rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-light)',
                    cursor: 'pointer',
                    display: 'flex'
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', height: '42px', marginTop: '0.25rem' }}
              disabled={isLoading || isMicrosoftLoading}
            >
              <span>{isLoading ? 'Autenticando...' : 'Acessar Painel'}</span>
              {!isLoading && <ArrowRight size={15} />}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
