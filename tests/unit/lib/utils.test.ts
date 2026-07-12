import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('cn() utility function', () => {
  describe('basic functionality', () => {
    it('should return empty string for no inputs', () => {
      expect(cn()).toBe('');
    });

    it('should return single class name', () => {
      expect(cn('text-red-500')).toBe('text-red-500');
    });

    it('should merge multiple class names', () => {
      expect(cn('text-red-500', 'bg-blue-500', 'p-4')).toBe('text-red-500 bg-blue-500 p-4');
    });
  });

  describe('conditional class names', () => {
    it('should handle conditional expressions with truthy values', () => {
      expect(cn('base-class', true && 'conditional-class')).toBe('base-class conditional-class');
    });

    it('should handle conditional expressions with falsy values', () => {
      expect(cn('base-class', false && 'conditional-class')).toBe('base-class');
    });

    it('should handle ternary operators', () => {
      expect(cn('base-class', true ? 'true-class' : 'false-class')).toBe('base-class true-class');
      expect(cn('base-class', false ? 'true-class' : 'false-class')).toBe('base-class false-class');
    });

    it('should handle multiple conditional classes', () => {
      const isActive = true;
      const isDisabled = false;
      expect(cn('btn', isActive && 'active', isDisabled && 'disabled')).toBe('btn active');
    });
  });

  describe('Tailwind conflict resolution', () => {
    it('should resolve conflicting Tailwind classes (later wins)', () => {
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });

    it('should resolve padding conflicts', () => {
      expect(cn('p-4', 'p-2')).toBe('p-2');
    });

    it('should resolve margin conflicts', () => {
      expect(cn('m-4', 'm-2')).toBe('m-2');
    });

    it('should resolve color conflicts with different variants', () => {
      expect(cn('bg-red-500', 'bg-blue-600')).toBe('bg-blue-600');
    });

    it('should handle multiple conflicts', () => {
      expect(cn('text-red-500 bg-blue-500 p-4', 'text-green-500 bg-yellow-500 p-2'))
        .toBe('text-green-500 bg-yellow-500 p-2');
    });
  });

  describe('edge cases', () => {
    it('should handle empty strings', () => {
      expect(cn('', 'text-red-500', '')).toBe('text-red-500');
    });

    it('should handle undefined values', () => {
      expect(cn('text-red-500', undefined)).toBe('text-red-500');
    });

    it('should handle null values', () => {
      expect(cn('text-red-500', null)).toBe('text-red-500');
    });

    it('should handle arrays of classes', () => {
      expect(cn(['text-red-500', 'bg-blue-500'], 'p-4')).toBe('text-red-500 bg-blue-500 p-4');
    });

    it('should handle objects with boolean values', () => {
      expect(cn({ 'text-red-500': true, 'bg-blue-500': false, 'p-4': true }))
        .toBe('text-red-500 p-4');
    });
  });

  describe('real-world use cases', () => {
    it('should handle button variant classes', () => {
      const variant = 'primary';
      const size = 'lg';
      const isActive = true;

      expect(
        cn(
          'base-btn',
          variant === 'primary' && 'btn-primary',
          variant === 'secondary' && 'btn-secondary',
          size === 'lg' && 'btn-lg',
          isActive && 'active'
        )
      ).toBe('base-btn btn-primary btn-lg active');
    });

    it('should handle conditional styling with overrides', () => {
      const isError = true;
      expect(
        cn(
          'text-gray-500 bg-white border-gray-300',
          isError && 'text-red-500 bg-red-50 border-red-500'
        )
      ).toBe('text-red-500 bg-red-50 border-red-500');
    });

    it('should handle complex component state', () => {
      const props = {
        disabled: false,
        loading: true,
        error: false
      };

      expect(
        cn(
          'input-base',
          props.disabled && 'opacity-50 cursor-not-allowed',
          props.loading && 'animate-pulse',
          props.error && 'border-red-500'
        )
      ).toBe('input-base animate-pulse');
    });
  });
});
