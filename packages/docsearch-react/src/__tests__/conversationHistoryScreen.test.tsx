import { cleanup, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ConversationHistoryScreen } from '../Sidepanel/ConversationHistoryScreen';
import { buildDummyAskAiHit } from '../utils/ai';

describe('ConversationHistoryScreen', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the characters the user typed in the conversation title', () => {
    const question = `What's the "R&D" plan?`;
    const conversation = buildDummyAskAiHit(question, [
      { id: '1', role: 'user', parts: [{ type: 'text', text: question }] },
    ]);

    const { container } = render(
      <ConversationHistoryScreen
        conversations={{
          add: vi.fn(),
          remove: vi.fn(),
          getAll: () => [conversation],
        }}
        selectConversation={vi.fn()}
      />
    );

    const title = container.querySelector(
      '.DocSearch-Sidepanel-RecentConversation-title'
    );
    expect(title?.textContent).toBe(question);
  });
});
