import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isPlaceholder = !supabaseUrl || supabaseUrl.includes('your-project-id') || !supabaseAnonKey || supabaseAnonKey.includes('your-anon-key');

let _supabase: any;
if (!isPlaceholder) {
	_supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
		// In-memory mock Supabase client for demo when real keys are not provided
		type User = { id: string; email: string; password?: string; role?: string };
		// Seed a default admin account for local/demo usage
		const users: Record<string, User> = {
			'admin@demo.com': { id: 'admin-1', email: 'admin@demo.com', password: 'admin123', role: 'admin' }
		};
	let currentUser: User | null = null;
	const cards: Record<string, any> = {};

	const mock = {
		auth: {
			async signUp({ email, password }: { email: string; password: string }) {
				if (users[email]) return { error: { message: 'User already exists' } };
				const id = Date.now().toString();
				const u = { id, email, password };
				users[email] = u;
				currentUser = u;
				return { error: null };
			},
			async signInWithPassword({ email, password }: { email: string; password: string }) {
				const u = users[email];
				if (!u || u.password !== password) return { error: { message: 'Invalid credentials' } };
				currentUser = u;
				return { error: null };
			},
			async getUser() {
				return { data: { user: currentUser } };
			},
			async signOut() {
				currentUser = null;
				return { error: null };
			}
		},
		from(table: string) {
			const self: any = { _table: table, _filters: {} };
			self.select = function () { return this; };
			self.eq = function (field: string, value: any) { this._filters[field] = value; return this; };
			self.maybeSingle = async function () {
				if (self._table === 'cards') {
					const userId = self._filters['user_id'];
					for (const id in cards) {
						if (cards[id].user_id === userId) return { data: cards[id], error: null };
					}
					return { data: null, error: null };
				}
				return { data: null, error: null };
			};
			self.insert = async function (rows: any[]) {
				for (const r of rows) {
					const id = Date.now().toString() + Math.random().toString(36).slice(2,8);
					r.id = id;
					cards[id] = r;
				}
				return { error: null };
			};
			self.update = async function (payload: any) {
				const id = self._filters['id'];
				if (id && cards[id]) {
					cards[id] = { ...cards[id], ...payload };
					return { error: null };
				}
				return { error: { message: 'Not found' } };
			};
			return self;
		}
	};
	_supabase = mock;
}

export const supabase = _supabase;
