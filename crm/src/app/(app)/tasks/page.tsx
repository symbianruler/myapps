import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { createTaskAction, toggleTaskAction, deleteTaskAction } from "@/lib/actions/tasks";

export default async function TasksPage() {
  await requireUser();
  const [tasks, users] = await Promise.all([
    db.task.findMany({
      orderBy: [{ completed: "asc" }, { dueDate: "asc" }],
      include: { assignee: true, contact: true, deal: true },
    }),
    db.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold text-zinc-900">Tasks</h1>

      <form action={createTaskAction} className="flex flex-wrap gap-2 rounded-lg border border-zinc-200 bg-white p-4">
        <input type="hidden" name="returnTo" value="/tasks" />
        <input
          name="title"
          placeholder="New task"
          required
          className="min-w-[12rem] flex-1 rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none"
        />
        <input
          name="dueDate"
          type="date"
          className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none"
        />
        <select
          name="assigneeId"
          className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none"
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
      </form>

      <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-3 p-3">
            <form action={toggleTaskAction} className="flex flex-1 items-center gap-3">
              <input type="hidden" name="id" value={task.id} />
              <input type="hidden" name="completed" value={String(task.completed)} />
              <input type="hidden" name="returnTo" value="/tasks" />
              <button type="submit" className="shrink-0">
                <span
                  className={`inline-block h-4 w-4 rounded-sm border ${
                    task.completed ? "border-zinc-900 bg-zinc-900" : "border-zinc-300"
                  }`}
                />
              </button>
              <div>
                <div className={`text-sm font-medium ${task.completed ? "text-zinc-400 line-through" : "text-zinc-900"}`}>
                  {task.title}
                </div>
                <div className="text-xs text-zinc-500">
                  {task.assignee.name}
                  {task.dueDate && ` · due ${new Date(task.dueDate).toLocaleDateString()}`}
                  {task.contact && (
                    <>
                      {" · "}
                      <Link href={`/contacts/${task.contact.id}`} className="hover:underline">
                        {task.contact.firstName} {task.contact.lastName}
                      </Link>
                    </>
                  )}
                  {task.deal && (
                    <>
                      {" · "}
                      <Link href={`/deals/${task.deal.id}`} className="hover:underline">
                        {task.deal.title}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </form>
            <form action={deleteTaskAction}>
              <input type="hidden" name="id" value={task.id} />
              <input type="hidden" name="returnTo" value="/tasks" />
              <button type="submit" className="text-xs text-zinc-400 hover:text-red-600">
                Remove
              </button>
            </form>
          </li>
        ))}
        {tasks.length === 0 && <li className="p-6 text-center text-sm text-zinc-500">No tasks yet.</li>}
      </ul>
    </div>
  );
}
