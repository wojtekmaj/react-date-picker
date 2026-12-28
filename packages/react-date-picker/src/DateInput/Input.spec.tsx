import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { createRef } from 'react';
import updateInputWidth from 'update-input-width';

import Input from './Input.js';

vi.mock(import('update-input-width'), () => ({
  default: vi.fn(),
  getFontShorthand: () => '16px sans-serif',
}));

describe('Input', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each`
    target            | event
    ${window}         | ${'load'}
    ${document.fonts} | ${'loadingdone'}
  `('updates the width once on $event after the value changes', async ({ target, event }) => {
    vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
    vi.spyOn(document.fonts, 'check').mockReturnValue(false);

    const inputRef = createRef<HTMLInputElement>();
    const props = { inputRef, max: 31, min: 1, name: 'day', onChange: vi.fn() };

    const { rerender, unmount } = await render(<Input {...props} value="1" />);

    await rerender(<Input {...props} value="12" />);

    vi.mocked(updateInputWidth).mockClear();
    target.dispatchEvent(new Event(event));

    expect(updateInputWidth).toHaveBeenCalledExactlyOnceWith(inputRef.current);

    await unmount();

    target.dispatchEvent(new Event(event));

    expect(updateInputWidth).toHaveBeenCalledTimes(1);
  });
});
