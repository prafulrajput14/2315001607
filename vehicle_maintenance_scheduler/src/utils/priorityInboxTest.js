const { getTopPriorityNotifications } = require("./priorityInbox");

const notifications = [
  {
    id: 1,
    type: "Event",
    message: "Annual fest registration open",
    isRead: false,
    createdAt: "2026-06-10T09:00:00Z"
  },
  {
    id: 2,
    type: "Placement",
    message: "CSX Corporation hiring update",
    isRead: false,
    createdAt: "2026-06-10T10:00:00Z"
  },
  {
    id: 3,
    type: "Result",
    message: "Semester result declared",
    isRead: false,
    createdAt: "2026-06-10T11:00:00Z"
  },
  {
    id: 4,
    type: "Placement",
    message: "TCS Ninja registration started",
    isRead: true,
    createdAt: "2026-06-10T12:00:00Z"
  },
  {
    id: 5,
    type: "Event",
    message: "Hackathon final round",
    isRead: false,
    createdAt: "2026-06-10T13:00:00Z"
  },
  {
    id: 6,
    type: "Placement",
    message: "Microsoft internship drive",
    isRead: false,
    createdAt: "2026-06-10T14:00:00Z"
  },
  {
    id: 7,
    type: "Result",
    message: "Internal marks uploaded",
    isRead: false,
    createdAt: "2026-06-10T15:00:00Z"
  },
  {
    id: 8,
    type: "Placement",
    message: "Google hiring challenge",
    isRead: false,
    createdAt: "2026-06-10T16:00:00Z"
  },
  {
    id: 9,
    type: "Event",
    message: "Coding club meetup",
    isRead: false,
    createdAt: "2026-06-10T17:00:00Z"
  },
  {
    id: 10,
    type: "Result",
    message: "Lab result updated",
    isRead: false,
    createdAt: "2026-06-10T18:00:00Z"
  },
  {
    id: 11,
    type: "Placement",
    message: "Amazon SDE assessment",
    isRead: false,
    createdAt: "2026-06-10T19:00:00Z"
  },
  {
    id: 12,
    type: "Event",
    message: "Workshop reminder",
    isRead: false,
    createdAt: "2026-06-10T20:00:00Z"
  }
];

const topNotifications = getTopPriorityNotifications(notifications);

console.log("Top priority unread notifications:");
console.log(topNotifications);