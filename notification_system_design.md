# Stage 1

## Core Notification Actions

The notification system should support creating notifications, fetching user notifications, marking notifications as read, deleting notifications, and sending real-time notification updates.

## REST API Design

### 1. Create Notification

POST /api/notifications

Headers:
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "studentIds": [1042, 1043],
  "type": "Placement",
  "message": "CSX Corporation hiring"
}

Response:
{
  "message": "notification created successfully",
  "notificationId": "uuid"
}

### 2. Get Notifications for Student

GET /api/students/:studentId/notifications

Response:
{
  "notifications": [
    {
      "id": "uuid",
      "studentId": 1042,
      "type": "Placement",
      "message": "CSX Corporation hiring",
      "isRead": false,
      "createdAt": "2026-04-22T17:51:18Z"
    }
  ]
}

### 3. Mark Notification as Read

PATCH /api/notifications/:notificationId/read

Response:
{
  "message": "notification marked as read"
}

### 4. Delete Notification

DELETE /api/notifications/:notificationId

Response:
{
  "message": "notification deleted successfully"
}

## Real-Time Mechanism

For real-time notifications, WebSocket can be used. When a student logs in, the client opens a socket connection. The backend maps studentId with socketId. Whenever a new notification is created, the server pushes the notification to the connected student immediately.

---

# Stage 2

## Database Choice

I would use PostgreSQL because notification data has a clear relational structure. Students and notifications can be stored in separate tables and joined using student_notification mapping. PostgreSQL also supports indexing, transactions, enum types, and reliable querying for large data.

## Schema

### students

```sql
CREATE TABLE students (
  id BIGINT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE NOT NULL
);

```

### notifications

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  notification_type VARCHAR(30) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### student_notifications

```sql
CREATE TABLE student_notifications (
  id UUID PRIMARY KEY,
  student_id BIGINT REFERENCES students(id),
  notification_id UUID REFERENCES notifications(id),
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Indexes

```sql
CREATE INDEX idx_student_unread_time
ON student_notifications (student_id, is_read, created_at DESC);

CREATE INDEX idx_notification_type_time
ON notifications (notification_type, created_at DESC);
```

## Scale Handling

For large data, unread notification queries can become slow if there is no index. I would use composite indexes, pagination, Redis cache for unread count, and a background queue for bulk delivery.

---

# Stage 3

The given query is:

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt DESC;
```

This query can be slow because it filters by studentID and isRead and then sorts by createdAt. With millions of notifications, the database may scan many rows.

A better index would be:

```sql
CREATE INDEX idx_student_read_created
ON student_notifications (student_id, is_read, created_at DESC);
```

After indexing, the query becomes much faster because the database can directly find unread notifications for one student in latest-first order.

The expected complexity becomes close to:

```txt
O(log N + K)
```

where K is the number of notifications returned.

Indexing every column is not a good idea because indexes increase storage and slow down insert/update operations. Indexes should be created only for frequently used filters and sorting columns.

Query to get students who received Placement notifications in the last 7 days:

```sql
SELECT DISTINCT sn.student_id
FROM student_notifications sn
JOIN notifications n ON sn.notification_id = n.id
WHERE n.notification_type = 'Placement'
AND n.created_at >= NOW() - INTERVAL '7 days';
```

---

# Stage 4

Fetching notifications from the database on every page load is not efficient at high scale. If many students open the app together, the database will receive repeated read queries.

A better approach is:

1. Use pagination for notification list.
2. Cache unread notification count in Redis.
3. Use WebSocket for real-time updates.
4. Use polling only as fallback.
5. Archive old notifications after a fixed time.

This design reduces database load and gives faster response to users. The tradeoff is that caching and WebSocket handling make the system slightly more complex.

---

# Stage 5

The given implementation sends email, saves database records, and pushes notifications inside one loop. This is not reliable because if email sending fails in the middle, some students may get notifications and others may not.

A better design is to keep database write and delivery separate.

## Improved Flow

1. Create one notification record.
2. Create student notification records in bulk.
3. Add email and push jobs into a queue.
4. Worker services process jobs.
5. Failed jobs are retried.

## Working JavaScript Style Flow

```js
async function notifyStudents(studentIds, message) {
  const notification = await createNotification({
    type: "Placement",
    message
  });

  const studentNotifications = studentIds.map((studentId) => ({
    studentId,
    notificationId: notification.id,
    isRead: false
  }));

  await saveStudentNotifications(studentNotifications);

  for (const studentId of studentIds) {
    await addJobToQueue("send_email", {
      studentId,
      notificationId: notification.id
    });

    await addJobToQueue("send_push", {
      studentId,
      notificationId: notification.id
    });
  }

  return {
    message: "notification request accepted",
    notificationId: notification.id
  };
}
```

This approach is more reliable because database save happens first and email/push delivery can be retried separately.

---

# Stage 6

## Priority Inbox Requirement

The system should show the top 10 unread notifications by priority. Priority depends on type and recency.

Priority order:

1. Placement
2. Result
3. Event

For the same notification type, the latest notification should come first.

## Efficient Approach

I would maintain a min heap of size 10. Each notification gets a priority score. The lowest priority notification stays at the top of the heap. If a new notification has a higher priority than the heap root, the root is removed and the new notification is inserted.

This avoids sorting all notifications every time.

Time complexity:

```txt
O(N log 10)
```

Since heap size is fixed at 10, this is practically O(N).

Space complexity:

```txt
O(10)
```