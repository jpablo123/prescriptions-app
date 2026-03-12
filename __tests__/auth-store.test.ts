import { useAuth } from '@/store/auth';

// Mock api module
jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: jest.fn((key: string) => { delete store[key]; }),
    clear: jest.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

import api from '@/lib/api';

describe('Auth Store', () => {
  beforeEach(() => {
    localStorageMock.clear();
    useAuth.setState({ user: null, loading: true });
    jest.clearAllMocks();
  });

  it('should have initial state', () => {
    const state = useAuth.getState();
    expect(state.user).toBeNull();
    expect(state.loading).toBe(true);
  });

  it('should login and store tokens', async () => {
    (api.post as jest.Mock).mockResolvedValue({
      data: { accessToken: 'access-123', refreshToken: 'refresh-456' },
    });
    (api.get as jest.Mock).mockResolvedValue({
      data: { id: '1', email: 'test@test.com', name: 'Test', role: 'doctor' },
    });

    await useAuth.getState().login('test@test.com', 'password');

    expect(localStorageMock.setItem).toHaveBeenCalledWith('accessToken', 'access-123');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('refreshToken', 'refresh-456');
    expect(useAuth.getState().user).toEqual({
      id: '1',
      email: 'test@test.com',
      name: 'Test',
      role: 'doctor',
    });
  });

  it('should logout and clear state', () => {
    useAuth.setState({
      user: { id: '1', email: 'test@test.com', name: 'Test', role: 'doctor' },
    });

    useAuth.getState().logout();

    expect(localStorageMock.removeItem).toHaveBeenCalledWith('accessToken');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('refreshToken');
    expect(useAuth.getState().user).toBeNull();
  });

  it('should load profile when token exists', async () => {
    localStorageMock.getItem.mockReturnValue('some-token');
    (api.get as jest.Mock).mockResolvedValue({
      data: { id: '1', email: 'dr@test.com', name: 'Dr. Test', role: 'doctor' },
    });

    await useAuth.getState().loadProfile();

    expect(useAuth.getState().user).toEqual({
      id: '1',
      email: 'dr@test.com',
      name: 'Dr. Test',
      role: 'doctor',
    });
    expect(useAuth.getState().loading).toBe(false);
  });

  it('should set loading false when no token', async () => {
    localStorageMock.getItem.mockReturnValue(null);

    await useAuth.getState().loadProfile();

    expect(useAuth.getState().user).toBeNull();
    expect(useAuth.getState().loading).toBe(false);
  });

  it('should clear tokens on profile load error', async () => {
    localStorageMock.getItem.mockReturnValue('expired-token');
    (api.get as jest.Mock).mockRejectedValue(new Error('Unauthorized'));

    await useAuth.getState().loadProfile();

    expect(localStorageMock.removeItem).toHaveBeenCalledWith('accessToken');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('refreshToken');
    expect(useAuth.getState().user).toBeNull();
    expect(useAuth.getState().loading).toBe(false);
  });
});
