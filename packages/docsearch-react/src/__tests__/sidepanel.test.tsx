import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import React from 'react';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import '@testing-library/jest-dom/vitest';

import { Sidepanel } from '../Sidepanel/Sidepanel';

vi.mock('../useIsMobile', () => ({ useIsMobile: () => false }));

const props = {
  appId: 'test-app',
  apiKey: 'test-key',
  agentId: 'test-agent',
  onOpen: vi.fn(),
  onClose: vi.fn(),
};

describe('Sidepanel closed state', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterAll(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it.each(['floating', 'inline'] as const)(
    'makes the mounted %s panel inert by default',
    (variant) => {
      render(<Sidepanel {...props} variant={variant} />);

      // JSDOM doesn't implement inert focus or accessibility-tree behavior.
      // Browser regressions cover those; here we check the native attribute.
      expect(screen.getByRole('dialog')).toHaveAttribute('inert');
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    }
  );

  it('restores interaction without remounting or clearing panel and draft state', () => {
    const { rerender } = render(<Sidepanel {...props} isOpen={true} />);
    const panel = screen.getByRole('dialog');
    const prompt = screen.getByRole('textbox');

    expect(panel).not.toHaveAttribute('inert');
    fireEvent.change(prompt, { target: { value: 'A follow-up question' } });
    fireEvent.click(screen.getByTitle('Expand or collapse Sidepanel'));
    fireEvent.click(screen.getByTitle('Conversation history'));

    rerender(<Sidepanel {...props} isOpen={false} />);

    expect(panel).toHaveAttribute('inert');
    expect(prompt).toBeInTheDocument();

    rerender(<Sidepanel {...props} isOpen={true} />);

    expect(screen.getByRole('dialog')).toBe(panel);
    expect(panel).not.toHaveAttribute('inert');
    expect(panel).toHaveClass('is-expanded');
    expect(screen.getByRole('textbox')).toBe(prompt);
    expect(prompt).toHaveValue('A follow-up question');
    expect(screen.getByText('My conversation history')).toBeInTheDocument();
  });

  it.each(['I', ''])(
    'shows the guardrail fallback instead of the truncated response %j',
    async (delta) => {
      const fallbackResponse =
        "I'm sorry, I can only answer documentation questions.";
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          [
            { type: 'start', messageId: 'guardrail-answer' },
            { type: 'start-step' },
            { type: 'text-start', id: 'answer' },
            { type: 'text-delta', id: 'answer', delta },
            { type: 'text-end', id: 'answer' },
            { type: 'finish-step' },
            {
              type: 'data-guardrail-violation',
              data: {
                category: 'off_topic_questions',
                guardrailType: 'input',
                fallbackResponse,
              },
            },
            { type: 'finish' },
          ]
            .map((event) => `data: ${JSON.stringify(event)}\n\n`)
            .join('') + 'data: [DONE]\n\n',
          { headers: { 'content-type': 'text/event-stream' } }
        )
      );
      const { rerender } = render(<Sidepanel {...props} isOpen={true} />);
      const prompt = screen.getByRole('textbox');
      fireEvent.change(prompt, { target: { value: 'An off-topic question' } });
      fireEvent.submit(prompt.closest('form')!);

      await screen.findByText(fallbackResponse);
      expect(screen.queryByText('I', { exact: true })).not.toBeInTheDocument();
      rerender(<Sidepanel {...props} isOpen={false} />);
      rerender(<Sidepanel {...props} isOpen={true} />);
      expect(screen.getByText(fallbackResponse)).toBeInTheDocument();
    }
  );

  it('preserves conversation messages across close and reopen', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        [
          { type: 'text-start', id: 'answer' },
          { type: 'text-delta', id: 'answer', delta: 'Saved answer' },
          { type: 'text-end', id: 'answer' },
          { type: 'finish' },
        ]
          .map((event) => `data: ${JSON.stringify(event)}\n\n`)
          .join(''),
        { headers: { 'content-type': 'text/event-stream' } }
      )
    );
    const { rerender } = render(<Sidepanel {...props} isOpen={true} />);
    const prompt = screen.getByRole('textbox');
    fireEvent.change(prompt, { target: { value: 'My question' } });
    fireEvent.submit(prompt.closest('form')!);

    await screen.findByText('Saved answer');
    rerender(<Sidepanel {...props} isOpen={false} />);
    expect(screen.getByRole('dialog')).toHaveAttribute('inert');
    rerender(<Sidepanel {...props} isOpen={true} />);

    expect(screen.getByText('My question')).toBeInTheDocument();
    expect(screen.getByText('Saved answer')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });
});

describe('Sidepanel while an answer is streaming', () => {
  const storageKey = `__DOCSEARCH_ASKAI_CONVERSATIONS__${props.appId}`;

  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterAll(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  async function askQuestion(
    question = 'My question'
  ): Promise<{ finishAnswer: () => void }> {
    let controller: ReadableStreamDefaultController<Uint8Array>;
    const body = new ReadableStream<Uint8Array>({
      start(streamController) {
        controller = streamController;
      },
    });
    const send = (event: Record<string, unknown>): void =>
      controller.enqueue(
        new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`)
      );
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(body, { headers: { 'content-type': 'text/event-stream' } })
    );

    const prompt = screen.getByRole('textbox');
    fireEvent.change(prompt, { target: { value: question } });
    fireEvent.submit(prompt.closest('form')!);
    send({ type: 'text-start', id: 'answer' });
    send({
      type: 'text-delta',
      id: 'answer',
      delta: `Answer to ${question}`,
    });
    await screen.findByText(`Answer to ${question}`);

    return {
      finishAnswer(): void {
        send({ type: 'text-end', id: 'answer' });
        send({ type: 'finish' });
        controller.close();
      },
    };
  }

  it('saves the conversation once the answer is complete', async () => {
    render(<Sidepanel {...props} isOpen={true} />);
    const { finishAnswer } = await askQuestion();
    expect(localStorage.getItem(storageKey)).toBeNull();

    finishAnswer();

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual([
        expect.objectContaining({ query: 'My question' }),
      ]);
    });
  });

  it('starts a new conversation', async () => {
    render(<Sidepanel {...props} isOpen={true} />);
    await askQuestion();

    fireEvent.click(screen.getByTitle('Start a new conversation'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText('My question')).not.toBeInTheDocument();
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it('does not save a conversation again when it is restored', async () => {
    const stored = JSON.stringify([
      {
        anchor: 'stored',
        chatId: 'stored-chat-id',
        content: null,
        hierarchy: {
          lvl0: 'askAI',
          lvl1: 'Earlier question',
          lvl2: '2026-08-19T00:00:00.000Z',
        },
        messages: [
          {
            id: 'stored-message-id',
            parts: [{ text: 'Earlier question', type: 'text' }],
            role: 'user',
          },
        ],
        objectID: 'Earlier question',
        query: 'Earlier question',
        type: 'askAI',
      },
    ]);
    localStorage.setItem(storageKey, stored);
    render(<Sidepanel {...props} isOpen={true} />);
    await askQuestion();

    fireEvent.click(screen.getByTitle('Conversation history'));
    fireEvent.click(screen.getByText('Earlier question'));

    expect(screen.queryByText('My question')).not.toBeInTheDocument();
    expect(localStorage.getItem(storageKey)).toBe(stored);
  });

  it('does not save the current conversation again when it is restored', async () => {
    render(<Sidepanel {...props} isOpen={true} />);
    const { finishAnswer } = await askQuestion();
    finishAnswer();
    await waitFor(() => {
      expect(localStorage.getItem(storageKey)).not.toBeNull();
    });
    await askQuestion('My follow-up');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    fireEvent.click(screen.getByTitle('Conversation history'));
    fireEvent.click(screen.getByText('My question'));

    expect(screen.getByText('My question')).toBeInTheDocument();
    expect(screen.queryByText('My follow-up')).not.toBeInTheDocument();
    expect(setItem).not.toHaveBeenCalledWith(storageKey, expect.anything());
  });
});
