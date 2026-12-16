import { describe, expect, it } from 'vitest';
import { api, bearer, registerUser } from './helpers.js';

describe('projects & todos', () => {
  it('alur utama: project → todo → inbox → pindah → toggle → hapus project', async () => {
    const { token } = await registerUser();
    const auth = bearer(token);

    // Buat project
    const project = await api().post('/api/v1/projects').set(auth).send({ name: 'Skripsi', color: '#ff8800' });
    expect(project.status).toBe(201);
    const projectId = project.body.id as string;

    // Todo di dalam project
    const inProject = await api().post('/api/v1/todos').set(auth).send({ title: 'Bab 1', projectId, priority: 'HIGH' });
    expect(inProject.status).toBe(201);
    expect(inProject.body.projectId).toBe(projectId);

    // Todo tanpa project (Inbox)
    const inbox = await api().post('/api/v1/todos').set(auth).send({ title: 'Beli kopi' });
    expect(inbox.status).toBe(201);
    expect(inbox.body.projectId).toBeNull();

    // Filter inbox
    const inboxList = await api().get('/api/v1/todos?inbox=true').set(auth);
    expect(inboxList.body.map((t: { title: string }) => t.title)).toEqual(['Beli kopi']);

    // List project berisi jumlah todo
    const projects = await api().get('/api/v1/projects').set(auth);
    expect(projects.body[0]._count.todos).toBe(1);
    expect(projects.body[0].doneCount).toBe(0);

    // Pindahkan todo Inbox ke project
    const moved = await api().patch(`/api/v1/todos/${inbox.body.id}`).set(auth).send({ projectId });
    expect(moved.status).toBe(200);
    expect(moved.body.projectId).toBe(projectId);
    expect((await api().get(`/api/v1/projects/${projectId}/todos`).set(auth)).body).toHaveLength(2);

    // Keluarkan lagi ke Inbox
    const back = await api().patch(`/api/v1/todos/${inbox.body.id}`).set(auth).send({ projectId: null });
    expect(back.body.projectId).toBeNull();

    // Toggle selesai
    const toggled = await api().patch(`/api/v1/todos/${inProject.body.id}/toggle`).set(auth);
    expect(toggled.body.isDone).toBe(true);
    const done = await api().get(`/api/v1/projects/${projectId}/todos?isDone=true`).set(auth);
    expect(done.body).toHaveLength(1);
    const afterToggle = await api().get('/api/v1/projects').set(auth);
    expect(afterToggle.body[0]).toMatchObject({ _count: { todos: 1 }, doneCount: 1 });

    // Detail project berisi todos
    const detail = await api().get(`/api/v1/projects/${projectId}`).set(auth);
    expect(detail.body.todos).toHaveLength(1);

    // Hapus project → todo di dalamnya ikut terhapus, todo inbox tetap
    expect((await api().delete(`/api/v1/projects/${projectId}`).set(auth)).status).toBe(204);
    expect((await api().get(`/api/v1/todos/${inProject.body.id}`).set(auth)).status).toBe(404);
    expect((await api().get(`/api/v1/todos/${inbox.body.id}`).set(auth)).status).toBe(200);
  });

  it('user lain tidak bisa akses data (404)', async () => {
    const a = await registerUser('A');
    const b = await registerUser('B');

    const project = await api().post('/api/v1/projects').set(bearer(a.token)).send({ name: 'Rahasia A' });
    const todo = await api().post('/api/v1/todos').set(bearer(a.token)).send({ title: 'Todo A' });

    expect((await api().get(`/api/v1/projects/${project.body.id}`).set(bearer(b.token))).status).toBe(404);
    expect((await api().delete(`/api/v1/projects/${project.body.id}`).set(bearer(b.token))).status).toBe(404);
    expect((await api().get(`/api/v1/todos/${todo.body.id}`).set(bearer(b.token))).status).toBe(404);
    expect((await api().patch(`/api/v1/todos/${todo.body.id}/toggle`).set(bearer(b.token))).status).toBe(404);

    // B tidak bisa bikin todo di project milik A
    const sneaky = await api().post('/api/v1/todos').set(bearer(b.token)).send({ title: 'x', projectId: project.body.id });
    expect(sneaky.status).toBe(404);

    // List B kosong
    expect((await api().get('/api/v1/projects').set(bearer(b.token))).body).toEqual([]);
    expect((await api().get('/api/v1/todos').set(bearer(b.token))).body).toEqual([]);
  });

  it('validasi: id bukan uuid, body kosong, query bentrok (400)', async () => {
    const { token } = await registerUser();
    const auth = bearer(token);
    expect((await api().get('/api/v1/todos/abc').set(auth)).status).toBe(400);
    expect((await api().post('/api/v1/todos').set(auth).send({})).status).toBe(400);
    expect((await api().patch('/api/v1/projects/00000000-0000-4000-8000-000000000000').set(auth).send({})).status).toBe(400);
    const clash = await api().get('/api/v1/todos?inbox=true&projectId=00000000-0000-4000-8000-000000000000').set(auth);
    expect(clash.status).toBe(400);
  });
});
