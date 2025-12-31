import { render, screen } from '@testing-library/react';
import Home from '../app/page';

// Mock the Scanner component since it uses browser APIs not available in JSDOM
jest.mock('@/components/Scanner', () => {
    return function MockScanner({ onScan }) {
        return (
            <div data-testid="mock-scanner">
                <button onClick={() => onScan('123456')}>Simulate Scan</button>
            </div>
        );
    };
});

// Mock fetch for API calls
global.fetch = jest.fn(() =>
    Promise.resolve({
        json: () => Promise.resolve({ success: true, product: { name: 'Test Product', status: 'ACTIVE' } }),
    })
);

describe('Home Page', () => {
    it('renders the product verifier title', () => {
        render(<Home />);
        const heading = screen.getByRole('heading', { name: /Product Verifier/i });
        expect(heading).toBeInTheDocument();
    });

    it('renders the start scanner button initially', () => {
        render(<Home />);
        const button = screen.getByRole('button', { name: /Start Scanner/i });
        expect(button).toBeInTheDocument();
    });
});
