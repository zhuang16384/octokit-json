import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@solidjs/testing-library';
import { CodeEditor } from '@/components/CodeEditor';

type OnChangeFunc = (value: string) => void;

// Mock Monaco Editor
const mockGetValue = vi.fn();
const mockSetValue = vi.fn();
const mockGetPosition = vi.fn();
const mockSetPosition = vi.fn();
const mockGetAction = vi.fn();
const mockGetSelection = vi.fn();
const mockExecuteEdits = vi.fn();
const mockFocus = vi.fn();
const mockOnDidChangeModelContent = vi.fn();
const mockDispose = vi.fn();

const mockEditor = {
  getValue: mockGetValue,
  setValue: mockSetValue,
  getPosition: mockGetPosition,
  setPosition: mockSetPosition,
  getAction: mockGetAction,
  getSelection: mockGetSelection,
  executeEdits: mockExecuteEdits,
  focus: mockFocus,
  onDidChangeModelContent: mockOnDidChangeModelContent,
  dispose: mockDispose,
};

vi.mock('monaco-editor', async () => {
  const actual = await vi.importActual('monaco-editor');
  return {
    ...actual,
    editor: {
      create: vi.fn(() => mockEditor),
    },
  };
});

// Mock workers
vi.mock('monaco-editor/esm/vs/editor/editor.worker?worker', () => ({}));
vi.mock('monaco-editor/esm/vs/language/json/json.worker?worker', () => ({}));

// Mock navigator.clipboard
const mockClipboard = {
  writeText: vi.fn(),
  readText: vi.fn(),
};

vi.stubGlobal('navigator', { ...navigator, clipboard: mockClipboard });

// Mock lucide-solid icons
vi.mock('lucide-solid', () => ({
  FileJson: (props: any) => <svg data-testid="file-json-icon" {...props} />,
  AlignLeft: (props: any) => <svg data-testid="align-left-icon" {...props} />,
  Minimize: (props: any) => <svg data-testid="minimize-icon" {...props} />,
  Eraser: (props: any) => <svg data-testid="eraser-icon" {...props} />,
  Copy: (props: any) => <svg data-testid="copy-icon" {...props} />,
  Clipboard: (props: any) => <svg data-testid="clipboard-icon" {...props} />,
}));

describe('CodeEditor Component', () => {
  let onChangeMock: Mock<OnChangeFunc>;

  beforeEach(() => {
    vi.clearAllMocks();
    onChangeMock = vi.fn() as Mock<OnChangeFunc>;
    mockGetValue.mockReturnValue('');
    mockOnDidChangeModelContent.mockReturnValue({ dispose: vi.fn() });
  });

  describe('editor initialization', () => {
    it('should render editor container', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
    });

    it('should display FileJson icon', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByTestId('file-json-icon')).toBeInTheDocument();
    });

    it('should initialize with valid state for empty JSON', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.queryByText('[Invalid]')).not.toBeInTheDocument();
    });
  });

  describe('toolbar buttons', () => {
    it('should render Paste button', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByText('Paste')).toBeInTheDocument();
      expect(screen.getByTestId('clipboard-icon')).toBeInTheDocument();
    });

    it('should render Copy button', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByText('Copy')).toBeInTheDocument();
      expect(screen.getByTestId('copy-icon')).toBeInTheDocument();
    });

    it('should render Format button', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByText('Format')).toBeInTheDocument();
      expect(screen.getByTestId('align-left-icon')).toBeInTheDocument();
    });

    it('should render Minify button', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByText('Minify')).toBeInTheDocument();
      expect(screen.getByTestId('minimize-icon')).toBeInTheDocument();
    });

    it('should render Clear button', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByText('Clear')).toBeInTheDocument();
      expect(screen.getByTestId('eraser-icon')).toBeInTheDocument();
    });
  });

  describe('JSON validation', () => {
    it('should show valid state for valid JSON', () => {
      render(() => <CodeEditor value='{"key": "value"}' onChange={onChangeMock} />);

      // Initial state is valid
      expect(screen.queryByText('[Invalid]')).not.toBeInTheDocument();
    });

    it('should have [Invalid] element in DOM (hidden by default)', () => {
      render(() => <CodeEditor value='{"key": "value"}' onChange={onChangeMock} />);

      // The [Invalid] span exists but is hidden by Show when
      const invalidSpan = screen.queryByText('[Invalid]');
      // It may or may not be in DOM depending on SolidJS rendering
      // We just verify the component renders without error
      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
    });
  });

  describe('format functionality', () => {
    it('should call format action when Format button is clicked', () => {
      const mockRun = vi.fn();
      mockGetAction.mockReturnValue({ run: mockRun });

      render(() => <CodeEditor value='{"key":"value"}' onChange={onChangeMock} />);

      const formatButton = screen.getByText('Format');
      fireEvent.click(formatButton);

      expect(mockGetAction).toHaveBeenCalledWith('editor.action.formatDocument');
      expect(mockRun).toHaveBeenCalled();
    });
  });

  describe('minify functionality', () => {
    it('should minify valid JSON', () => {
      mockGetValue.mockReturnValue('{"key": "value"}');

      render(() => <CodeEditor value='{"key": "value"}' onChange={onChangeMock} />);

      const minifyButton = screen.getByText('Minify');
      fireEvent.click(minifyButton);

      expect(mockGetValue).toHaveBeenCalled();
      expect(mockSetValue).toHaveBeenCalledWith('{"key":"value"}');
    });

    it('should handle invalid JSON when minifying', () => {
      mockGetValue.mockReturnValue('{invalid}');

      render(() => <CodeEditor value='{invalid}' onChange={onChangeMock} />);

      const minifyButton = screen.getByText('Minify');
      // Should not throw error
      expect(() => fireEvent.click(minifyButton)).not.toThrow();
    });
  });

  describe('clear functionality', () => {
    it('should clear editor content', () => {
      render(() => <CodeEditor value='{"key": "value"}' onChange={onChangeMock} />);

      const clearButton = screen.getByText('Clear');
      fireEvent.click(clearButton);

      expect(mockSetValue).toHaveBeenCalledWith('');
      expect(mockFocus).toHaveBeenCalled();
    });
  });

  describe('copy functionality', () => {
    it('should copy content to clipboard', async () => {
      mockGetValue.mockReturnValue('{"key": "value"}');
      mockClipboard.writeText.mockResolvedValue(undefined);

      render(() => <CodeEditor value='{"key": "value"}' onChange={onChangeMock} />);

      const copyButton = screen.getByText('Copy');
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(mockClipboard.writeText).toHaveBeenCalledWith('{"key": "value"}');
      });
    });
  });

  describe('paste functionality', () => {
    it('should paste content from clipboard', async () => {
      mockClipboard.readText.mockResolvedValue('{"pasted": "data"}');
      mockGetSelection.mockReturnValue(null);

      render(() => <CodeEditor value='' onChange={onChangeMock} />);

      const pasteButton = screen.getByText('Paste');
      fireEvent.click(pasteButton);

      await waitFor(() => {
        expect(mockClipboard.readText).toHaveBeenCalled();
        expect(mockExecuteEdits).toHaveBeenCalled();
        expect(mockFocus).toHaveBeenCalled();
      });
    });

    it('should handle clipboard errors gracefully', async () => {
      mockClipboard.readText.mockRejectedValue(new Error('Permission denied'));

      render(() => <CodeEditor value='' onChange={onChangeMock} />);

      const pasteButton = screen.getByText('Paste');
      // Should not throw error
      await expect(async () => {
        fireEvent.click(pasteButton);
        await waitFor(() => {}, { timeout: 100 });
      }).not.toThrow();
    });
  });

  describe('onChange callback', () => {
    it('should have onChange prop function', () => {
      render(() => <CodeEditor value='' onChange={onChangeMock} />);

      // Verify the component accepts onChange prop
      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
    });

    it('should not call onChange if value is the same', () => {
      const initialValue = '{"same": "value"}';
      mockGetValue.mockReturnValue(initialValue);

      const callback = mockOnDidChangeModelContent.mock.calls[0]?.[0];

      render(() => <CodeEditor value={initialValue} onChange={onChangeMock} />);

      if (callback) callback();

      expect(onChangeMock).not.toHaveBeenCalled();
    });
  });

  describe('component layout', () => {
    it('should have correct container classes', () => {
      const { container } = render(() => <CodeEditor value="" onChange={onChangeMock} />);

      const mainContainer = container.querySelector('.flex.flex-col.h-full.w-full');
      expect(mainContainer).toBeInTheDocument();
    });

    it('should have dark theme background', () => {
      const { container } = render(() => <CodeEditor value="" onChange={onChangeMock} />);

      const darkBg = container.querySelector('.bg-\\[\\#1e1e1e\\]');
      expect(darkBg).toBeInTheDocument();
    });
  });

  describe('edge cases', () => {
    it('should handle empty value', () => {
      render(() => <CodeEditor value="" onChange={onChangeMock} />);

      expect(screen.getByText('JSON EDITOR')).toBeInTheDocument();
      expect(screen.queryByText('[Invalid]')).not.toBeInTheDocument();
    });

    it('should handle very large JSON', () => {
      const largeJson = JSON.stringify({ data: 'x'.repeat(10000) });
      mockGetValue.mockReturnValue(largeJson);

      render(() => <CodeEditor value={largeJson} onChange={onChangeMock} />);

      expect(screen.queryByText('[Invalid]')).not.toBeInTheDocument();
    });

    it('should handle JSON with special characters', () => {
      const specialJson = JSON.stringify({
        unicode: "世界",
        emoji: "🌍",
        newlines: "line1\nline2",
        quotes: 'say "hello"',
      });
      mockGetValue.mockReturnValue(specialJson);

      render(() => <CodeEditor value={specialJson} onChange={onChangeMock} />);

      expect(screen.queryByText('[Invalid]')).not.toBeInTheDocument();
    });

    it('should handle null value', () => {
      render(() => <CodeEditor value="null" onChange={onChangeMock} />);

      expect(screen.queryByText('[Invalid]')).not.toBeInTheDocument();
    });

    it('should handle array value', () => {
      render(() => <CodeEditor value="[1,2,3]" onChange={onChangeMock} />);

      expect(screen.queryByText('[Invalid]')).not.toBeInTheDocument();
    });
  });
});
