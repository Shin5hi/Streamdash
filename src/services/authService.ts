import { UserSession, AuthResult } from '../types';

const STORAGE_KEY = 'streamdash_user_session';

class AuthService {
  private static _instance: AuthService;
  private currentSession: UserSession | null = null;
  private listeners: Array<(session: UserSession | null) => void> = [];

  private constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this.currentSession = JSON.parse(saved);
      } catch {
        this.currentSession = null;
      }
    }
  }

  public static getInstance(): AuthService {
    if (!AuthService._instance) {
      AuthService._instance = new AuthService();
    }
    return AuthService._instance;
  }

  public subscribe(listener: (session: UserSession | null) => void): () => void {
    this.listeners.push(listener);
    listener(this.currentSession);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.currentSession));
  }

  public getSession(): UserSession | null {
    return this.currentSession;
  }

  public isLoggedIn(): boolean {
    return !!this.currentSession;
  }

  public async login(email: string, pass: string): Promise<AuthResult> {
    await new Promise(r => setTimeout(r, 450));

    if (!email || !pass) {
      return { success: false, errorMessage: 'Por favor completa todos los campos' };
    }

    if (pass.length < 6) {
      return { success: false, errorMessage: 'La contraseña debe tener al menos 6 caracteres' };
    }

    const session: UserSession = {
      id: 'user_' + Date.now(),
      email,
      displayName: email.split('@')[0] || 'Streamer',
      avatarUrl: 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
      token: 'jwt_' + Math.random().toString(36).substring(2),
      createdAt: new Date().toISOString(),
    };

    this.currentSession = session;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.notify();

    return { success: true, session };
  }

  public async register(email: string, pass: string, displayName?: string): Promise<AuthResult> {
    await new Promise(r => setTimeout(r, 500));

    if (!email || !pass) {
      return { success: false, errorMessage: 'Por favor completa todos los campos' };
    }

    if (pass.length < 6) {
      return { success: false, errorMessage: 'La contraseña debe tener al menos 6 caracteres' };
    }

    const session: UserSession = {
      id: 'user_' + Date.now(),
      email,
      displayName: displayName?.trim() || email.split('@')[0] || 'Streamer',
      avatarUrl: 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
      token: 'jwt_' + Math.random().toString(36).substring(2),
      createdAt: new Date().toISOString(),
    };

    this.currentSession = session;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.notify();

    return { success: true, session };
  }

  public logout(): void {
    this.currentSession = null;
    localStorage.removeItem(STORAGE_KEY);
    this.notify();
  }
}

export const authService = AuthService.getInstance();
