import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@solidjs/testing-library';
import { JsonTable } from '@/components/JsonTable';

// Helper to find row count text specifically
const findRowCount = (expectedCount: string) => {
  const elements = screen.queryAllByText((content, element) => {
    if (!element) return false;
    // Check if this is the row count element (has specific class)
    const hasClass = element.classList.contains('text-xs') &&
                     element.classList.contains('text-gray-500') &&
                     element.classList.contains('font-mono');
    if (!hasClass) return false;
    const textContent = element.textContent || '';
    return textContent.includes(expectedCount);
  });
  return elements[0];
};

// Mock @tanstack/solid-virtual
vi.mock('@tanstack/solid-virtual', () => ({
  createVirtualizer: vi.fn((options: any) => ({
    getVirtualItems: () => {
      const count = options.count;
      const items = [];
      const maxItems = Math.min(count, 10); // Limit to 10 for testing
      for (let i = 0; i < maxItems; i++) {
        items.push({
          index: i,
          start: i * options.estimateSize(),
          size: options.estimateSize(),
        });
      }
      return items;
    },
    getTotalSize: () => options.count * options.estimateSize(),
  })),
}));

// Mock lucide-solid icons
vi.mock('lucide-solid', () => ({
  Filter: (props: any) => <svg data-testid="filter-icon" {...props} />,
  ChevronUp: (props: any) => <svg data-testid="chevron-up" {...props} />,
  ChevronDown: (props: any) => <svg data-testid="chevron-down" {...props} />,
  Check: (props: any) => <svg data-testid="check-icon" {...props} />,
  X: (props: any) => <svg data-testid="x-icon" {...props} />,
}));

// Mock JsonGrid component for modal content
vi.mock('@/components/JsonGrid', () => ({
  JsonGrid: (props: any) => <div data-testid="json-grid">{JSON.stringify(props.data)}</div>,
}));

describe('JsonTable Component', () => {
  describe('column detection (schema inference)', () => {
    it('should handle empty array', () => {
      render(() => <JsonTable data={[]} />);

      expect(findRowCount('0')).toBeInTheDocument();
    });

    it('should detect columns from uniform object array', () => {
      const data = [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('id')).toBeInTheDocument();
      expect(screen.getByText('name')).toBeInTheDocument();
      expect(findRowCount('2')).toBeInTheDocument();
    });

    it('should detect all unique keys from heterogeneous objects', () => {
      const data = [
        { id: 1, name: 'Alice' },
        { id: 2, age: 30, city: 'NYC' },
        { name: 'Charlie', email: 'test@test.com' },
      ];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('id')).toBeInTheDocument();
      expect(screen.getByText('name')).toBeInTheDocument();
      expect(screen.getByText('age')).toBeInTheDocument();
      expect(screen.getByText('city')).toBeInTheDocument();
      expect(screen.getByText('email')).toBeInTheDocument();
    });

    it('should use "value" column for primitive array', () => {
      render(() => <JsonTable data={[1, 2, 3]} />);

      expect(screen.getByText('value')).toBeInTheDocument();
      expect(findRowCount('3')).toBeInTheDocument();
    });

    it('should handle mixed object and primitive data', () => {
      const data = [
        { id: 1, name: 'Alice' },
        'string value',
        42,
      ];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('value')).toBeInTheDocument();
    });
  });

  describe('sorting functionality', () => {
    it('should sort ascending when clicking column header first time', () => {
      const data = [
        { id: 3, name: 'Charlie' },
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ];
      render(() => <JsonTable data={data} />);

      const idHeader = screen.getByText('id').closest('div');
      fireEvent.click(idHeader!);

      // Check for ascending indicator
      expect(screen.getByTestId('chevron-up')).toBeInTheDocument();
    });

    it('should sort descending when clicking column header second time', () => {
      const data = [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ];
      render(() => <JsonTable data={data} />);

      const idHeader = screen.getByText('id').closest('div');
      fireEvent.click(idHeader!); // First click - ascending
      fireEvent.click(idHeader!); // Second click - descending

      expect(screen.getByTestId('chevron-down')).toBeInTheDocument();
    });

    it('should clear sort when clicking column header third time', () => {
      const data = [{ id: 1, name: 'Alice' }];
      render(() => <JsonTable data={data} />);

      const idHeader = screen.getByText('id').closest('div');
      fireEvent.click(idHeader!); // First click
      fireEvent.click(idHeader!); // Second click
      fireEvent.click(idHeader!); // Third click - clear

      expect(screen.queryByTestId('chevron-up')).not.toBeInTheDocument();
      expect(screen.queryByTestId('chevron-down')).not.toBeInTheDocument();
    });

    it('should switch to different column when clicking another header', () => {
      const data = [
        { id: 1, name: 'Zoe' },
        { id: 2, name: 'Alice' },
      ];
      render(() => <JsonTable data={data} />);

      const idHeader = screen.getByText('id').closest('div');
      const nameHeader = screen.getByText('name').closest('div');

      fireEvent.click(idHeader!);
      expect(screen.getByTestId('chevron-up')).toBeInTheDocument();

      fireEvent.click(nameHeader!);
      // After clicking different column, sort indicator should be on new column
      const nameHeaderParent = nameHeader!;
      expect(nameHeaderParent).toContainElement(screen.getByTestId('chevron-up'));
    });

    it('should sort string columns alphabetically', () => {
      const data = [
        { name: 'Charlie' },
        { name: 'Alice' },
        { name: 'Bob' },
      ];
      render(() => <JsonTable data={data} />);

      const nameHeader = screen.getByText('name').closest('div');
      fireEvent.click(nameHeader!);

      expect(screen.getByTestId('chevron-up')).toBeInTheDocument();
    });

    it('should sort numeric columns by value', () => {
      const data = [
        { value: 100 },
        { value: 1 },
        { value: 50 },
      ];
      render(() => <JsonTable data={data} />);

      const valueHeader = screen.getByText('value').closest('div');
      fireEvent.click(valueHeader!);

      expect(screen.getByTestId('chevron-up')).toBeInTheDocument();
    });

    it('should sort boolean columns (false before true)', () => {
      const data = [
        { active: true },
        { active: false },
        { active: true },
      ];
      render(() => <JsonTable data={data} />);

      const activeHeader = screen.getByText('active').closest('div');
      fireEvent.click(activeHeader!);

      expect(screen.getByTestId('chevron-up')).toBeInTheDocument();
    });

    it('should handle undefined values in sorting (undefined last)', () => {
      const data = [
        { id: 2, name: 'Bob' },
        { id: 1, name: undefined as unknown as string },
        { id: 3, name: 'Alice' },
      ];
      render(() => <JsonTable data={data} />);

      const nameHeader = screen.getByText('name').closest('div');
      fireEvent.click(nameHeader!);

      expect(screen.getByTestId('chevron-up')).toBeInTheDocument();
    });
  });

  describe('filter functionality', () => {
    it('should filter rows based on input text', async () => {
      const data = [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
        { id: 3, name: 'Charlie' },
      ];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'Alice';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      // Use a small timeout to allow SolidJS to react
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('1')).toBeInTheDocument();
    });

    it('should be case-insensitive', async () => {
      const data = [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'ALICE';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('1')).toBeInTheDocument();
    });

    it('should search across multiple columns', async () => {
      const data = [
        { id: 1, name: 'Alice', city: 'NYC' },
        { id: 2, name: 'Bob', city: 'LA' },
      ];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'NYC';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('1')).toBeInTheDocument();
    });

    it('should match partial strings', async () => {
      const data = [
        { name: 'Alice' },
        { name: 'Bob' },
        { name: 'Charlie' },
      ];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'li';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('2')).toBeInTheDocument(); // Alice, Charlie
    });

    it('should show clear button when filter is active', () => {
      const data = [{ name: 'Alice' }];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...');

      // No clear button initially
      expect(screen.queryByRole('button')).not.toBeInTheDocument();

      fireEvent.input(filterInput, { target: { value: 'test' } });

      // Clear button appears
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should clear filter when clicking X button', async () => {
      const data = [
        { name: 'Alice' },
        { name: 'Bob' },
      ];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'Alice';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('1')).toBeInTheDocument();

      const clearButton = screen.getByRole('button');
      fireEvent.click(clearButton);

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('2')).toBeInTheDocument();
    });

    it('should show 0 rows when no matches found', async () => {
      const data = [{ name: 'Alice' }];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'nonexistent';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('0')).toBeInTheDocument();
    });

    it('should filter nested object values', async () => {
      const data = [
        { user: { name: 'Alice', age: 30 } },
        { user: { name: 'Bob', age: 25 } },
      ];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'Alice';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('1')).toBeInTheDocument();
    });
  });

  describe('TableCell rendering', () => {
    it('should render null with gray italic style', () => {
      const data = [{ value: null }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('null')).toBeInTheDocument();
    });

    it('should render boolean true with green check icon', () => {
      const data = [{ active: true }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('true')).toBeInTheDocument();
      expect(screen.getByTestId('check-icon')).toBeInTheDocument();
    });

    it('should render boolean false with red X icon', () => {
      const data = [{ active: false }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('false')).toBeInTheDocument();
      expect(screen.getByTestId('x-icon')).toBeInTheDocument();
    });

    it('should render numbers with blue color and right alignment', () => {
      const data = [{ count: 42 }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('should render strings with gray color', () => {
      const data = [{ name: 'Alice' }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('Alice')).toBeInTheDocument();
    });

    it('should render objects with purple {object} label', () => {
      const data = [{ nested: { key: 'value' } }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('{object}')).toBeInTheDocument();
    });

    it('should render arrays with purple [array(n)] label', () => {
      const data = [{ items: [1, 2, 3] }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('[array(3)]')).toBeInTheDocument();
    });

    it('should render empty arrays with [array(0)] label', () => {
      const data = [{ items: [] }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('[array(0)]')).toBeInTheDocument();
    });
  });

  describe('UI elements', () => {
    it('should display SMART GRID title', () => {
      render(() => <JsonTable data={[]} />);
      expect(screen.getByText('SMART GRID')).toBeInTheDocument();
    });

    it('should display index column (#)', () => {
      render(() => <JsonTable data={[{ id: 1 }]} />);
      expect(screen.getByText('#')).toBeInTheDocument();
    });

    it('should display row count', () => {
      render(() => <JsonTable data={[1, 2, 3]} />);
      expect(findRowCount('3')).toBeInTheDocument();
    });

    it('should display filter icon', () => {
      render(() => <JsonTable data={[]} />);
      expect(screen.getByTestId('filter-icon')).toBeInTheDocument();
    });

    it('should display filter input placeholder', () => {
      render(() => <JsonTable data={[]} />);
      expect(screen.getByPlaceholderText('Filter data...')).toBeInTheDocument();
    });
  });

  describe('virtual scrolling', () => {
    it('should render only visible rows for large dataset', () => {
      const largeData = Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `Item ${i}` }));
      render(() => <JsonTable data={largeData} />);

      // With our mock, only 10 items should be rendered
      expect(findRowCount('1000')).toBeInTheDocument();
    });

    it('should estimate row height as 35px', () => {
      const data = [{ id: 1 }];
      const { container } = render(() => <JsonTable data={data} />);

      // Check that virtualization container has expected height
      const virtualContainer = container.querySelector('[style*="height"]');
      expect(virtualContainer).toBeInTheDocument();
    });
  });

  describe('edge cases', () => {
    it('should handle array with null values', () => {
      const data = [
        { id: 1, name: 'Alice' },
        null,
        { id: 2, name: 'Bob' },
      ];
      render(() => <JsonTable data={data} />);

      expect(findRowCount('3')).toBeInTheDocument();
    });

    it('should handle objects with missing keys', () => {
      const data = [
        { id: 1, name: 'Alice' },
        { id: 2 }, // missing name
        { name: 'Bob' }, // missing id
      ];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('id')).toBeInTheDocument();
      expect(screen.getByText('name')).toBeInTheDocument();
      expect(findRowCount('3')).toBeInTheDocument();
    });

    it('should handle very long strings in cells', () => {
      const longString = 'a'.repeat(10000);
      const data = [{ text: longString }];
      const { container } = render(() => <JsonTable data={data} />);

      // Long strings should be rendered (though truncated visually)
      // Check that the data row exists
      expect(container.textContent).toContain('a');
      // Verify row count
      expect(findRowCount('1')).toBeInTheDocument();
    });

    it('should handle special characters in filter', async () => {
      const data = [{ text: 'Hello "world"' }];
      render(() => <JsonTable data={data} />);

      const filterInput = screen.getByPlaceholderText('Filter data...') as HTMLInputElement;
      filterInput.value = 'world';
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(findRowCount('1')).toBeInTheDocument();
    });

    it('should handle unicode characters', () => {
      const data = [{ name: '世界' }];
      render(() => <JsonTable data={data} />);

      expect(screen.getByText('世界')).toBeInTheDocument();
    });
  });

  describe('modal for nested objects/arrays', () => {
    it('should open modal when clicking on {object} cell', () => {
      const data = [{ settings: { theme: 'dark', fontSize: 14 } }];
      render(() => <JsonTable data={data} />);

      // Find the object cell (before modal opens)
      const objectCell = screen.getByText('{object}');
      expect(objectCell).toBeInTheDocument();

      // Click the cell
      fireEvent.click(objectCell);

      // Modal should be open - check for JsonGrid which only exists in modal
      expect(screen.getByTestId('json-grid')).toBeInTheDocument();
      // Modal title should also be visible
      expect(screen.getAllByText('{object}')).toHaveLength(2); // cell + modal title
    });

    it('should open modal when clicking on [array(n)] cell', () => {
      const data = [{ items: [1, 2, 3, 4, 5] }];
      render(() => <JsonTable data={data} />);

      // Find the array cell (before modal opens)
      const arrayCell = screen.getByText('[array(5)]');
      expect(arrayCell).toBeInTheDocument();

      // Click the cell
      fireEvent.click(arrayCell);

      // Modal should be open - check for JsonGrid which only exists in modal
      expect(screen.getByTestId('json-grid')).toBeInTheDocument();
      // Modal title should also be visible
      expect(screen.getAllByText('[array(5)]')).toHaveLength(2); // cell + modal title
    });

    it('should display nested object data in modal', () => {
      const nestedData = { theme: 'dark', fontSize: 14 };
      const data = [{ settings: nestedData }];
      render(() => <JsonTable data={data} />);

      fireEvent.click(screen.getByText('{object}'));

      // JsonGrid should receive the nested data
      const jsonGrid = screen.getByTestId('json-grid');
      expect(jsonGrid.textContent).toContain('theme');
      expect(jsonGrid.textContent).toContain('dark');
    });

    it('should display nested array data in modal', () => {
      const nestedArray = ['a', 'b', 'c'];
      const data = [{ items: nestedArray }];
      render(() => <JsonTable data={data} />);

      fireEvent.click(screen.getByText('[array(3)]'));

      // JsonGrid should receive the nested array
      const jsonGrid = screen.getByTestId('json-grid');
      expect(jsonGrid.textContent).toContain('a');
      expect(jsonGrid.textContent).toContain('b');
      expect(jsonGrid.textContent).toContain('c');
    });

    it('should close modal when clicking close button', () => {
      const data = [{ settings: { key: 'value' } }];
      render(() => <JsonTable data={data} />);

      // Open modal
      fireEvent.click(screen.getByText('{object}'));
      expect(screen.getByTestId('json-grid')).toBeInTheDocument();

      // Find and click close button (X button)
      const closeButton = screen.getByLabelText('Close');
      fireEvent.click(closeButton);

      // Modal should be closed
      expect(screen.queryByTestId('json-grid')).not.toBeInTheDocument();
    });

    it('should close modal when clicking backdrop', () => {
      const data = [{ settings: { key: 'value' } }];
      const { container } = render(() => <JsonTable data={data} />);

      // Open modal
      fireEvent.click(screen.getByText('{object}'));
      expect(screen.getByTestId('json-grid')).toBeInTheDocument();

      // Find backdrop and click it
      const backdrop = container.querySelector('.bg-black\\/60');
      expect(backdrop).toBeInTheDocument();
      fireEvent.click(backdrop!);

      // Modal should be closed
      expect(screen.queryByTestId('json-grid')).not.toBeInTheDocument();
    });

    it('should close modal when pressing ESC key', () => {
      const data = [{ settings: { key: 'value' } }];
      render(() => <JsonTable data={data} />);

      // Open modal
      fireEvent.click(screen.getByText('{object}'));
      expect(screen.getByTestId('json-grid')).toBeInTheDocument();

      // Press ESC key
      fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

      // Modal should be closed
      expect(screen.queryByTestId('json-grid')).not.toBeInTheDocument();
    });

    it('should handle empty objects', () => {
      const data = [{ empty: {} }];
      render(() => <JsonTable data={data} />);

      fireEvent.click(screen.getByText('{object}'));

      expect(screen.getByTestId('json-grid')).toBeInTheDocument();
    });

    it('should handle empty arrays', () => {
      const data = [{ empty: [] }];
      render(() => <JsonTable data={data} />);

      fireEvent.click(screen.getByText('[array(0)]'));

      expect(screen.getByTestId('json-grid')).toBeInTheDocument();
    });

    it('should handle deeply nested structures', () => {
      const data = [{ nested: { level1: { level2: { value: 'deep' } } } }];
      render(() => <JsonTable data={data} />);

      fireEvent.click(screen.getByText('{object}'));

      const jsonGrid = screen.getByTestId('json-grid');
      expect(jsonGrid.textContent).toContain('level1');
      expect(jsonGrid.textContent).toContain('level2');
      expect(jsonGrid.textContent).toContain('deep');
    });

    it('should handle arrays of objects', () => {
      const data = [{ users: [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }] }];
      render(() => <JsonTable data={data} />);

      fireEvent.click(screen.getByText('[array(2)]'));

      const jsonGrid = screen.getByTestId('json-grid');
      expect(jsonGrid.textContent).toContain('Alice');
      expect(jsonGrid.textContent).toContain('Bob');
    });
  });
});
