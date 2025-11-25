import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

/**
 * Service to handle Supabase client operations
 * Provides a singleton instance of the Supabase client
 */
@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient | null = null;

  constructor() {
    this.initializeClient();
  }

  /**
   * Initializes the Supabase client with environment credentials
   * Only creates the client if credentials are provided
   */
  private initializeClient(): void {
    if (environment.supabase.url && environment.supabase.anonKey) {
      this.supabase = createClient(
        environment.supabase.url,
        environment.supabase.anonKey
      );
    }
  }

  /**
   * Gets the Supabase client instance
   * @returns SupabaseClient instance or null if not initialized
   */
  getClient(): SupabaseClient | null {
    return this.supabase;
  }

  /**
   * Checks if the Supabase client is properly configured
   * @returns true if client is initialized, false otherwise
   */
  isConfigured(): boolean {
    return this.supabase !== null;
  }
}
