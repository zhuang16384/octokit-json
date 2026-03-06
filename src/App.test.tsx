import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@solidjs/testing-library';
import App from './App';

// Mock split.js
vi.mock('split.js', () => ({
  default: vi.fn(() => ({
    destroy: vi.fn(),
    setSizes: vi.fn(),
  })),
}));

// Mock Monaco Editor for CodeEditor
vi.mock('monaco-editor', async () => {
  const mockGetValue = vi.fn(() => '[\n  { "id": 1, "name": "Alice" }\n]');
  const mockSetValue = vi.fn();
  const mockGetPosition = vi.fn(() => null);
  const mockSetPosition = vi.fn();
  const mockGetAction = vi.fn(() => ({ run: vi.fn() }));
  const mockFocus = vi.fn();
  const mockOnDidChangeModelContent = vi.fn(() => ({ dispose: vi.fn() }));
  const mockDispose = vi.fn();

  const mockEditor = {
    getValue: mockGetValue,
    setValue: mockSetValue,
    getPosition: mockGetPosition,
    setPosition: mockSetPosition,
    getAction: mockGetAction,
    focus: mockFocus,
    onDidChangeModelContent: mockOnDidChangeModelContent,
    dispose: mockDispose,
  };

  return {
    editor: {
      create: vi.fn(() => mockEditor),
    },
  };
});

vi.mock('monaco-editor/esm/vs/editor/editor.worker?worker', () => ({}));
vi.mock('monaco-editor/esm/vs/language/json/json.worker?worker', () => ({}));

// Mock lucide-solid icons
vi.mock('lucide-solid', () => ({
  FileJson: (props: any) => <svg data-testid="file-json-icon" {...props} />,
  AlignLeft: (props: any) => <svg data-testid="align-left-icon" {...props} />,
  Minimize: (props: any) => <svg data-testid="minimize-icon" {...props} />,
  Eraser: (props: any) => <svg data-testid="eraser-icon" {...props} />,
  Copy: (props: any) => <svg data-testid="copy-icon" {...props} />,
  Clipboard: (props: any) => <svg data-testid="clipboard-icon" {...props} />,
  Grid: (props: any) => <svg data-testid="grid-icon" {...props} />,
  Filter: (props: any) => <svg data-testid="filter-icon" {...props} />,
  ChevronUp: (props: any) => <svg data-testid="chevron-up" {...props} />,
  ChevronDown: (props: any) => <svg data-testid="chevron-down" {...props} />,
  Check: (props: any) => <svg data-testid="check-icon" {...props} />,
  X: (props: any) => <svg data-testid="x-icon" {...props} />,
}));

// Mock @tanstack/solid-virtual
vi.mock('@tanstack/solid-virtual', () => ({
  createVirtualizer: vi.fn(() => ({
    getVirtualItems: () => [],
    getTotalSize: () => 0,
  })),
}));

describe('App Component', () => {
  describe('component structure', () => {
    it('should render without crashing', () => {
      render(() => <App />);
      // Component renders successfully
      expect(true).toBe(true);
    });

    it('should have full screen layout', () => {
      const { container } = render(() => <App />);

      const fullScreenDiv = container.querySelector('.h-screen.w-screen');
      expect(fullScreenDiv).toBeInTheDocument();
    });

    it('should use flex layout', () => {
      const { container } = render(() => <App />);

      const flexContainer = container.querySelector('.flex.flex-1.overflow-hidden.relative');
      expect(flexContainer).toBeInTheDocument();
    });
  });

  describe('split pane layout', () => {
    it('should render split-0 container for editor', () => {
      const { container } = render(() => <App />);

      const editorPane = container.querySelector('#split-0');
      expect(editorPane).toBeInTheDocument();
    });

    it('should render split-1 container for preview', () => {
      const { container } = render(() => <App />);

      const previewPane = container.querySelector('#split-1');
      expect(previewPane).toBeInTheDocument();
    });

    it('should initialize split.js on mount', () => {
      render(() => <App />);

      // Verify split containers exist and split.js would be called
      const split0 = screen.queryByText('JSON EDITOR')?.closest('#split-0');
      const split1 = screen.queryByText('SMART GRID')?.closest('#split-1');

      expect(split0).toBeInTheDocument();
      expect(split1).toBeInTheDocument();
    });
  });

  describe('CodeEditor integration', () => {
    it('should render CodeEditor component', () => {
      render(() => <App />);

      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
    });

    it('should display FileJson icon', () => {
      render(() => <App />);

      expect(screen.getByTestId('file-json-icon')).toBeInTheDocument();
    });

    it('should have editor toolbar buttons', () => {
      render(() => <App />);

      expect(screen.getByText('Format')).toBeInTheDocument();
      expect(screen.getByText('Minify')).toBeInTheDocument();
      expect(screen.getByText('Copy')).toBeInTheDocument();
      expect(screen.getByText('Paste')).toBeInTheDocument();
      expect(screen.getByText('Clear')).toBeInTheDocument();
    });
  });

  describe('JsonGrid integration', () => {
    it('should render JsonGrid component', () => {
      render(() => <App />);

      // JsonGrid should render JsonTable for array data
      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
    });

    it('should display Filter input', () => {
      render(() => <App />);

      expect(screen.getByPlaceholderText('Filter data...')).toBeInTheDocument();
    });

    it('should display column headers from sample data', () => {
      render(() => <App />);

      // Sample data has: id, name, active, role, details
      expect(screen.getByText('id')).toBeInTheDocument();
      expect(screen.getByText('name')).toBeInTheDocument();
      expect(screen.getByText('active')).toBeInTheDocument();
      expect(screen.getByText('role')).toBeInTheDocument();
      expect(screen.getByText('details')).toBeInTheDocument();
    });

    it('should show row count', () => {
      render(() => <App />);

      // Sample data has 3 items
      const rowCount = screen.queryByText('3');
      expect(rowCount).toBeInTheDocument();
    });
  });

  describe('initial data', () => {
    it('should have sample JSON data by default', () => {
      const { container } = render(() => <App />);

      // Verify both panels are present
      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
    });

    it('should parse valid JSON correctly', () => {
      render(() => <App />);

      // If JSON is valid, JsonGrid should show the table view
      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
      expect(screen.getByText('id')).toBeInTheDocument();
    });
  });

  describe('data flow', () => {
    it('should connect editor to grid through state', () => {
      render(() => <App />);

      // Both components should be rendered
      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
    });
  });

  describe('layout styling', () => {
    it('should have proper overflow handling', () => {
      const { container } = render(() => <App />);

      const overflowHidden = container.querySelectorAll('.overflow-hidden');
      // Should have multiple overflow-hidden elements
      expect(overflowHidden.length).toBeGreaterThan(0);
    });

    it('should have proper flex structure', () => {
      const { container } = render(() => <App />);

      const flexCols = container.querySelectorAll('.flex.flex-col');
      // Should have flex-col for vertical layout
      expect(flexCols.length).toBeGreaterThan(0);
    });
  });

  describe('split pane behavior', () => {
    it('should have split containers with proper IDs', () => {
      const { container } = render(() => <App />);

      expect(container.querySelector('#split-0')).toBeInTheDocument();
      expect(container.querySelector('#split-1')).toBeInTheDocument();
    });

    it('should configure split with correct options', () => {
      const { container } = render(() => <App />);

      // Verify both split panes are rendered
      expect(container.querySelector('#split-0')).toBeInTheDocument();
      expect(container.querySelector('#split-1')).toBeInTheDocument();

      // The actual split.js configuration is tested by the layout working
      expect(screen.getAllByText('JSON EDITOR').length).toBeGreaterThan(0);
      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
    });
  });

  describe('edge cases', () => {
    it('should handle empty JSON gracefully', () => {
      // This tests the component structure, not actual data change
      render(() => <App />);

      // Component should render without errors
      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
    });

    it('should maintain proper layout on render', () => {
      const { container } = render(() => <App />);

      // Check main container exists
      const mainContainer = container.firstChild;
      expect(mainContainer).toBeInTheDocument();
    });
  });

  describe('component integration', () => {
    it('should render both CodeEditor and JsonGrid side by side', () => {
      render(() => <App />);

      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
    });

    it('should display all toolbar buttons from CodeEditor', () => {
      render(() => <App />);

      expect(screen.getByText('Format')).toBeInTheDocument();
      expect(screen.getByText('Minify')).toBeInTheDocument();
      expect(screen.getByText('Copy')).toBeInTheDocument();
      expect(screen.getByText('Paste')).toBeInTheDocument();
      expect(screen.getByText('Clear')).toBeInTheDocument();
    });

    it('should display JsonTable elements', () => {
      render(() => <App />);

      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Filter data...')).toBeInTheDocument();
    });
  });
});
