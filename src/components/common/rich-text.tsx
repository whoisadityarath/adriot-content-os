'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Heading2, Italic, List } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * Inline rich text editor (Tiptap). Calls onSave with HTML when focus leaves
 * and the content changed. Give it a `key` to reset it from outside.
 */
export function RichText({
  value,
  onSave,
  label,
  className,
  minHeight = 'min-h-24',
}: {
  value: string;
  onSave?: (html: string) => void;
  label: string;
  className?: string;
  minHeight?: string;
}) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] } })],
    content: value,
    editable: !!onSave,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        'aria-label': label,
        class: cn('prose-sm max-w-none rounded-md px-3 py-2 text-sm outline-none focus:bg-muted/40', minHeight),
      },
    },
    onBlur: ({ editor: e }) => {
      const html = e.getHTML();
      if (onSave && html !== value) onSave(html);
    },
  });

  const btn = (active: boolean) =>
    cn('rounded-sm p-1 text-muted-foreground hover:bg-muted hover:text-foreground', active && 'bg-muted text-foreground');

  return (
    <div className={cn('rich-text rounded-md border', className)}>
      {onSave && editor && (
        <div className="flex gap-0.5 border-b px-1.5 py-1" role="toolbar" aria-label={`${label} formatting`}>
          <button type="button" className={btn(editor.isActive('bold'))} aria-label="Bold" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}>
            <Bold className="size-3.5" />
          </button>
          <button type="button" className={btn(editor.isActive('italic'))} aria-label="Italic" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}>
            <Italic className="size-3.5" />
          </button>
          <button type="button" className={btn(editor.isActive('heading', { level: 2 }))} aria-label="Heading" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run(); }}>
            <Heading2 className="size-3.5" />
          </button>
          <button type="button" className={btn(editor.isActive('bulletList'))} aria-label="Bullet list" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBulletList().run(); }}>
            <List className="size-3.5" />
          </button>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
