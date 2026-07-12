import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@solidjs/testing-library';
import { JsonGrid } from '@/components/JsonGrid';

// Mock JsonTable component
vi.mock('@/components/JsonTable', () => ({
  JsonTable: (props: { data: unknown[] }) => (
    <div data-testid="json-table" data-row-count={props.data.length}>
      Mock JsonTable with {props.data.length} rows
    </div>
  ),
}));

describe('JsonGrid Component', () => {
  describe('data type routing', () => {
    it('should render JsonTable for array data', () => {
      const data = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }];
      render(() => <JsonGrid data={data} />);

      const table = screen.getByTestId('json-table');
      expect(table).toBeInTheDocument();
      expect(table).toHaveAttribute('data-row-count', '2');
    });

    it('should render JsonTable for object data (converted to key-value array)', () => {
      const data = { name: 'Alice', age: 30, city: 'NYC' };
      render(() => <JsonGrid data={data} />);

      const table = screen.getByTestId('json-table');
      expect(table).toBeInTheDocument();
      expect(table).toHaveAttribute('data-row-count', '3');
    });

    it('should render JsonTable for empty object {} (converted to empty array)', () => {
      render(() => <JsonGrid data={{}} />);

      const table = screen.getByTestId('json-table');
      expect(table).toBeInTheDocument();
      expect(table).toHaveAttribute('data-row-count', '0');
    });

    it('should render JsonTable for empty array []', () => {
      render(() => <JsonGrid data={[]} />);

      const table = screen.getByTestId('json-table');
      expect(table).toBeInTheDocument();
      expect(table).toHaveAttribute('data-row-count', '0');
    });

    it('should render JsonNode for string primitive', () => {
      render(() => <JsonGrid data="Hello World" />);

      expect(screen.queryByTestId('json-table')).not.toBeInTheDocument();
      expect(screen.getByText('"Hello World"')).toBeInTheDocument();
    });

    it('should render JsonNode for number primitive', () => {
      render(() => <JsonGrid data={42} />);

      expect(screen.queryByTestId('json-table')).not.toBeInTheDocument();
      expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('should render JsonNode for boolean primitive true', () => {
      render(() => <JsonGrid data={true} />);

      expect(screen.queryByTestId('json-table')).not.toBeInTheDocument();
      expect(screen.getByText('true')).toBeInTheDocument();
    });

    it('should render JsonNode for boolean primitive false', () => {
      render(() => <JsonGrid data={false} />);

      expect(screen.queryByTestId('json-table')).not.toBeInTheDocument();
      expect(screen.getByText('false')).toBeInTheDocument();
    });

    it('should render JsonNode for null value', () => {
      render(() => <JsonGrid data={null} />);

      expect(screen.queryByTestId('json-table')).not.toBeInTheDocument();
      expect(screen.getByText('null')).toBeInTheDocument();
    });

    it('should display invalid message for undefined', () => {
      render(() => <JsonGrid data={undefined} />);

      expect(screen.queryByTestId('json-table')).not.toBeInTheDocument();
      expect(screen.getByText('Invalid JSON or Empty')).toBeInTheDocument();
    });
  });

  describe('JsonNode - primitive values rendering', () => {
    it('should render string with yellow color and quotes', () => {
      render(() => <JsonGrid data="test string" />);

      const textElement = screen.getByText('"test string"');
      expect(textElement).toHaveClass('text-yellow-300');
    });

    it('should render number with green color', () => {
      render(() => <JsonGrid data={123.45} />);

      const numberElement = screen.getByText('123.45');
      expect(numberElement).toHaveClass('text-green-400');
    });

    it('should render boolean true with blue color', () => {
      render(() => <JsonGrid data={true} />);

      const booleanElement = screen.getByText('true');
      expect(booleanElement).toHaveClass('text-blue-400');
    });

    it('should render boolean false with blue color', () => {
      render(() => <JsonGrid data={false} />);

      const booleanElement = screen.getByText('false');
      expect(booleanElement).toHaveClass('text-blue-400');
    });

    it('should render null with gray italic color', () => {
      render(() => <JsonGrid data={null} />);

      const nullElement = screen.getByText('null');
      expect(nullElement).toHaveClass('text-gray-500');
    });

    it('should render zero correctly', () => {
      render(() => <JsonGrid data={0} />);

      expect(screen.getByText('0')).toBeInTheDocument();
      expect(screen.getByText('0')).toHaveClass('text-green-400');
    });

    it('should render empty string correctly', () => {
      render(() => <JsonGrid data="" />);

      expect(screen.getByText('""')).toBeInTheDocument();
    });

    it('should render negative numbers correctly', () => {
      render(() => <JsonGrid data={-42} />);

      const numberElement = screen.getByText('-42');
      expect(numberElement).toHaveClass('text-green-400');
    });

    it('should render floating point numbers correctly', () => {
      render(() => <JsonGrid data={3.14159} />);

      const numberElement = screen.getByText('3.14159');
      expect(numberElement).toHaveClass('text-green-400');
    });
  });

  describe('JsonNode - special characters and edge cases', () => {
    it('should render strings with special characters', () => {
      const testString = "Hello\nWorld\t!";
      render(() => <JsonGrid data={testString} />);

      // The string is wrapped in quotes and newlines are included
      const rendered = screen.getByText(new RegExp(`^"Hello.*World.*!"$`));
      expect(rendered).toBeInTheDocument();
    });

    it('should render unicode strings', () => {
      render(() => <JsonGrid data={"Hello 世界 🌍"} />);

      expect(screen.getByText('"Hello 世界 🌍"')).toBeInTheDocument();
    });

    it('should render very large numbers', () => {
      render(() => <JsonGrid data={9999999999} />);

      expect(screen.getByText('9999999999')).toBeInTheDocument();
      expect(screen.getByText('9999999999')).toHaveClass('text-green-400');
    });

    it('should render negative zero as 0', () => {
      render(() => <JsonGrid data={-0} />);

      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should render scientific notation numbers', () => {
      render(() => <JsonGrid data={1.23e5} />);

      expect(screen.getByText('123000')).toBeInTheDocument();
    });

    it('should render strings with quotes', () => {
      render(() => <JsonGrid data={'She said "hello"'} />);

      expect(screen.getByText('"She said \\"hello\\""')).toBeInTheDocument();
    });

    it('should render strings with backslashes', () => {
      render(() => <JsonGrid data={'path\\to\\file'} />);

      expect(screen.getByText('"path\\\\to\\\\file"')).toBeInTheDocument();
    });
  });

  describe('component structure and styling', () => {
    it('should have correct container classes', () => {
      const { container } = render(() => <JsonGrid data="test" />);

      const gridContainer = container.querySelector('.bg-\\[\\#1e1e1e\\]');
      expect(gridContainer).toBeInTheDocument();
    });

    it('should apply border classes', () => {
      const { container } = render(() => <JsonGrid data="test" />);

      const borderedElement = container.querySelector('.border-l.border-\\[\\#333\\]');
      expect(borderedElement).toBeInTheDocument();
    });

    it('should use flex layout', () => {
      const { container } = render(() => <JsonGrid data="test" />);

      const flexContainer = container.querySelector('.flex.flex-col');
      expect(flexContainer).toBeInTheDocument();
    });
  });

  describe('edge cases and invalid data', () => {
    it('should handle NaN as number', () => {
      render(() => <JsonGrid data={NaN} />);

      expect(screen.getByText('NaN')).toBeInTheDocument();
    });

    it('should handle Infinity', () => {
      render(() => <JsonGrid data={Infinity} />);

      expect(screen.getByText('Infinity')).toBeInTheDocument();
    });

    it('should handle -Infinity', () => {
      render(() => <JsonGrid data={-Infinity} />);

      expect(screen.getByText('-Infinity')).toBeInTheDocument();
    });

    it('should handle very long strings', () => {
      const longString = 'a'.repeat(10000);
      render(() => <JsonGrid data={longString} />);

      const textElement = screen.getByText(new RegExp(`^"${'a'.repeat(100)}.*"$`));
      expect(textElement).toBeInTheDocument();
    });
  });

  describe('object to array transformation', () => {
    it('should transform object with single property', () => {
      render(() => <JsonGrid data={{ key: 'value' } } />);

      const table = screen.getByTestId('json-table');
      expect(table).toHaveAttribute('data-row-count', '1');
    });

    it('should transform object with multiple properties', () => {
      render(() => <JsonGrid data={{ a: 1, b: 2, c: 3, d: 4 } } />);

      const table = screen.getByTestId('json-table');
      expect(table).toHaveAttribute('data-row-count', '4');
    });

    it('should transform object with nested values', () => {
      render(() => <JsonGrid data={{ user: { name: 'Alice', age: 30 } } } />);

      const table = screen.getByTestId('json-table');
      expect(table).toHaveAttribute('data-row-count', '1');
    });

    it('should transform object with mixed value types', () => {
      render(() => <JsonGrid data={{
        string: 'text',
        number: 42,
        bool: true,
        null: null,
        arr: [1, 2, 3]
      } } />);

      const table = screen.getByTestId('json-table');
      expect(table).toHaveAttribute('data-row-count', '5');
    });
  });
});
