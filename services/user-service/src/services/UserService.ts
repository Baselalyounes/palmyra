import { Repository } from 'typeorm';
import { User } from '../entities/User';
import { AppDataSource } from '../config/database';
import { AuthService } from './AuthService';

export interface CreateUserDto {
  email: string;
  password: string;
  nickname: string;
  language?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  email: string;
  nickname: string;
  language: string;
  role: string;
  isActive: boolean;
  fingerprint?: {
    vector: number[];
    colors: string[];
  };
  createdAt: Date;
  lastLoginAt?: Date;
}

export class UserService {
  private userRepository: Repository<User>;

  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }

  /**
   * Create a new user
   */
  async createUser(data: CreateUserDto): Promise<UserResponse> {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findOne({
        where: { email: data.email },
      });

      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Validate password strength
      const passwordValidation = AuthService.validatePasswordStrength(data.password);
      if (!passwordValidation.valid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }

      // Hash password
      const hashedPassword = await AuthService.hashPassword(data.password);

      // Create user
      const user = this.userRepository.create({
        email: data.email,
        password: hashedPassword,
        nickname: data.nickname,
        language: data.language || 'en',
        role: 'user',
        isActive: true,
      });

      const savedUser = await this.userRepository.save(user);

      return this.toUserResponse(savedUser);
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(data: LoginDto): Promise<{ user: UserResponse; token: string }> {
    try {
      // Find user by email
      const user = await this.userRepository.findOne({
        where: { email: data.email },
      });

      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new Error('User account is disabled');
      }

      // Verify password
      const isPasswordValid = await AuthService.comparePassword(data.password, user.password);

      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Update last login time
      user.lastLoginAt = new Date();
      await this.userRepository.save(user);

      // Generate token
      const tokenResponse = AuthService.generateToken(user);

      return {
        user: this.toUserResponse(user),
        token: tokenResponse.accessToken,
      };
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<UserResponse | null> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        return null;
      }

      return this.toUserResponse(user);
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<UserResponse | null> {
    try {
      const user = await this.userRepository.findOne({
        where: { email },
      });

      if (!user) {
        return null;
      }

      return this.toUserResponse(user);
    } catch (error) {
      console.error('Error getting user by email:', error);
      throw error;
    }
  }

  /**
   * Update user fingerprint
   */
  async updateFingerprint(userId: string, fingerprint: { vector: number[]; colors: string[] }): Promise<void> {
    try {
      await this.userRepository.update(userId, { fingerprint });
    } catch (error) {
      console.error('Error updating fingerprint:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: Partial<Pick<User, 'nickname' | 'language'>>): Promise<UserResponse> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      if (data.nickname) user.nickname = data.nickname;
      if (data.language) user.language = data.language;

      const updatedUser = await this.userRepository.save(user);

      return this.toUserResponse(updatedUser);
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  /**
   * Deactivate user
   */
  async deactivateUser(userId: string): Promise<void> {
    try {
      await this.userRepository.update(userId, { isActive: false });
    } catch (error) {
      console.error('Error deactivating user:', error);
      throw error;
    }
  }

  /**
   * Convert User entity to UserResponse
   */
  private toUserResponse(user: User): UserResponse {
    return {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      language: user.language,
      role: user.role,
      isActive: user.isActive,
      fingerprint: user.fingerprint,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    };
  }
}
