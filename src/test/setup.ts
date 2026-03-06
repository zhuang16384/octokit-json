import '@testing-library/jest-dom';
import { cleanup } from '@solidjs/testing-library';

// Cleanup after each test
afterEach(() => {
  cleanup();
});
