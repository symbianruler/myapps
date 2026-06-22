import { createNoteAction } from "@/lib/actions/notes";
import { createTaskAction, toggleTaskAction, deleteTaskAction } from "@/lib/actions/tasks";

type Note = {
  id: string;
  body: string;
  createdAt: Date;
  author: { name: string };
};

type Task = {
  id: string;
  title: string;
  dueDate: Date | null;
  completed: boolean;
  assignee: { name: string };
};

export function ActivityPanel({
  notes,
  tasks,
  contactId,
  dealId,
  returnTo,
  users,
}: {
  notes: Note[];
  tasks: Task[];
  contactId?: string;
  dealId?: string;
  returnTo: string;
  users: { id: string; name: string }[];
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-medium text-zinc-900">Tasks</h2>
        <form action={createTaskAction} className="mb-3 space-y-2">
          {contactId && <input type="hidden" name="contactId" value={contactId} />}
          {dealId && <input type="hidden" name="dealId" value={dealId} />}
          <input type="hidden" name="returnTo" value={returnTo} />
          <input
            name="title"
            placeholder="New task"
            required
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <input
              name="dueDate"
              type="date"
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none"
            />
            <select
              name="assigneeId"
              className="min-w-0 flex-1 rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none"
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
            <button type="submit" className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-800">
              Add
            </button>
          </div>
        </form>

        <ul className="space-y-2">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center justify-between gap-2 text-sm">
              <form action={toggleTaskAction} className="flex flex-1 items-center gap-2">
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="completed" value={String(task.completed)} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <button type="submit" className="shrink-0">
                  <span
                    className={`inline-block h-4 w-4 rounded-sm border ${
                      task.completed ? "border-zinc-900 bg-zinc-900" : "border-zinc-300"
                    }`}
                  />
                </button>
                <span className={task.completed ? "text-zinc-400 line-through" : "text-zinc-900"}>
                  {task.title}
                </span>
              </form>
              <span className="shrink-0 text-xs text-zinc-400">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ""}
              </span>
              <form action={deleteTaskAction}>
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <button type="submit" className="text-xs text-zinc-400 hover:text-red-600">
                  Remove
                </button>
              </form>
            </li>
          ))}
          {tasks.length === 0 && <p className="text-sm text-zinc-500">No tasks yet.</p>}
        </ul>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-medium text-zinc-900">Notes</h2>
        <form action={createNoteAction} className="mb-3 space-y-2">
          {contactId && <input type="hidden" name="contactId" value={contactId} />}
          {dealId && <input type="hidden" name="dealId" value={dealId} />}
          <input type="hidden" name="returnTo" value={returnTo} />
          <textarea
            name="body"
            placeholder="Log a call, email, or meeting..."
            required
            rows={2}
            className="w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none"
          />
          <button type="submit" className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-800">
            Add note
          </button>
        </form>

        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="border-t border-zinc-100 pt-2 text-sm first:border-t-0 first:pt-0">
              <p className="text-zinc-900">{note.body}</p>
              <p className="mt-1 text-xs text-zinc-400">
                {note.author.name} · {new Date(note.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
          {notes.length === 0 && <p className="text-sm text-zinc-500">No notes yet.</p>}
        </ul>
      </div>
    </div>
  );
}
