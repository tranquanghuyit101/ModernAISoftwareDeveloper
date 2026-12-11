import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./dev.db";
}

const prisma = new PrismaClient();

const DEMO_USERS = [
  { email: "minhanh@university.edu", name: "Nguyen Minh Anh" },
  { email: "quochuy@university.edu", name: "Tran Quoc Huy" },
  { email: "hoangnam@university.edu", name: "Le Hoang Nam" },
  { email: "thuha@university.edu", name: "Pham Thu Ha" },
  { email: "ducthinh@university.edu", name: "Vo Duc Thinh" },
];

const SAMPLE_EVENTS = [
  {
    title: "AI Coding Agent Workshop: From Prompt to Production",
    description:
      "Thực hành xây dựng ứng dụng web full-stack với Coding Agent, viết PRD rõ ràng, kiểm thử tự động Vitest & Playwright và triển khai CI/CD trên GitHub Actions. Mang theo laptop đã cài Node.js LTS.",
    category: "Workshop",
    location: "Phòng Lab B302 – Khu Công nghệ",
    city: "Ho Chi Minh City",
    eventDate: "2026-12-15",
    capacity: 40,
    isOutdoor: false,
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "minhanh@university.edu",
  },
  {
    title: "Giải Bóng Đá Giao Hữu Các CLB Sinh Viên 2026",
    description:
      "Giải đấu mini 7 người giữa 8 CLB trong trường nhằm giao lưu và rèn luyện thể lực cuối học kỳ. Có nước uống miễn phí, trọng tài chuyên nghiệp và cúp lưu niệm cho đội vô địch.",
    category: "Sports",
    location: "Sân Cỏ Nhân Tạo Trung Tâm",
    city: "Ho Chi Minh City",
    eventDate: "2026-12-17",
    capacity: 60,
    isOutdoor: true,
    imageUrl:
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "quochuy@university.edu",
  },
  {
    title: "Đêm Nhạc Acoustic & Coffee Talk: Kết Nối Tân Sinh Viên",
    description:
      "Không gian âm nhạc acoustic ngoài trời do CLB Guitar tổ chức, kết hợp trò chuyện chia sẻ kinh nghiệm học tập, săn học bổng và tham gia hoạt động ngoại khóa cho sinh viên K19–K20.",
    category: "Social",
    location: "Sân Vườn Thư Viện Khu A",
    city: "Da Nang",
    eventDate: "2026-12-18",
    capacity: 80,
    isOutdoor: true,
    imageUrl:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "thuha@university.edu",
  },
  {
    title: "Hội Thảo Học Thuật: Bảo Mật Ứng Dụng Web Hiện Đại",
    description:
      "Tìm hiểu OWASP Top 10, phòng chống SQL Injection, Broken Access Control, Prompt Injection và cách tích hợp Semgrep SAST vào quy trình code review hàng ngày cùng diễn giả khách mời.",
    category: "Academic",
    location: "Hội Trường Lớn A101",
    city: "Ha Noi",
    eventDate: "2026-12-19",
    capacity: 120,
    isOutdoor: false,
    imageUrl:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "quochuy@university.edu",
  },
  {
    title: "UI/UX Design Jam với Tailwind CSS & Figma",
    description:
      "Workshop 3 tiếng thiết kế hệ thống Design Tokens, tối ưu responsive trên mobile 375px và áp dụng chuẩn Accessibility (WCAG) trực tiếp trên dự án React thực tế.",
    category: "Workshop",
    location: "Studio Sáng Tạo C205",
    city: "Ho Chi Minh City",
    eventDate: "2026-12-20",
    capacity: 30,
    isOutdoor: false,
    imageUrl:
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "minhanh@university.edu",
  },
  {
    title: "Chạy Bộ Gây Quỹ Học Bổng – Campus Green Run 5K",
    description:
      "Cung đường chạy 5km quanh khuôn viên đại học vào sáng Chủ Nhật. Mỗi lượt hoàn thành sẽ đóng góp 50.000đ từ nhà tài trợ vào quỹ học bổng sinh viên vượt khó.",
    category: "Sports",
    location: "Cổng Chính – Đại Lộ Xanh",
    city: "Da Nang",
    eventDate: "2026-12-21",
    capacity: 150,
    isOutdoor: true,
    imageUrl:
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "hoangnam@university.edu",
  },
  {
    title: "CLB Tiếng Anh: Boardgame & Debate Night",
    description:
      "Luyện phản xạ giao tiếp tiếng Anh tự nhiên qua các trò chơi Werewolf, Codenames và mini-debate về chủ đề 'AI trong giáo dục đại học'. Phù hợp với mọi trình độ.",
    category: "Social",
    location: "Phòng Sinh Hoạt Chung D104",
    city: "Ho Chi Minh City",
    eventDate: "2026-12-22",
    capacity: 25,
    isOutdoor: false,
    imageUrl:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "ducthinh@university.edu",
  },
  {
    title: "Seminar Nghiên Cứu Khoa Học: Viết Paper & Demo Day",
    description:
      "Hướng dẫn cấu trúc bài báo khoa học sinh viên, cách trình bày kết quả thực nghiệm (Human vs. AI Code Review) và kỹ năng demo trực tiếp trước hội đồng phản biện.",
    category: "Academic",
    location: "Phòng Hội Thảo Thư Viện Tầng 4",
    city: "Ha Noi",
    eventDate: "2026-12-23",
    capacity: 50,
    isOutdoor: false,
    imageUrl:
      "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "hoangnam@university.edu",
  },
  {
    title: "Ngày Hội Khởi Nghiệp EXE101 & Trao Đổi Sách Cũ",
    description:
      "Gian hàng giới thiệu sản phẩm MVP của các nhóm sinh viên EXE101, kết hợp khu vực trao đổi giáo trình, sách kỹ năng và giao lưu cùng mentor doanh nghiệp.",
    category: "Other",
    location: "Quảng Trường Trung Tâm Campus",
    city: "Can Tho",
    eventDate: "2026-12-26",
    capacity: 200,
    isOutdoor: true,
    imageUrl:
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "thuha@university.edu",
  },
  {
    title: "Mini Hackathon 6 Giờ: Xây Dựng MCP Server & Automation",
    description:
      "Thử thách lập trình theo nhóm 3–4 người tích hợp Model Context Protocol (MCP) với các API công khai để giải quyết bài toán đời sống sinh viên. Có pizza và giải thưởng hấp dẫn.",
    category: "Workshop",
    location: "Innovation Hub – Tầng 5 Tòa Beta",
    city: "Ho Chi Minh City",
    eventDate: "2026-12-28",
    capacity: 36,
    isOutdoor: false,
    imageUrl:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
    ownerEmail: "ducthinh@university.edu",
  },
];

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);
  const usersByEmail = new Map<string, number>();

  for (const u of DEMO_USERS) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name },
      create: { email: u.email, name: u.name, passwordHash },
    });
    usersByEmail.set(user.email, user.id);
  }

  let createdCount = 0;
  const userIds = Array.from(usersByEmail.values());

  for (let i = 0; i < SAMPLE_EVENTS.length; i++) {
    const ev = SAMPLE_EVENTS[i];
    const ownerId = usersByEmail.get(ev.ownerEmail)!;

    const existing = await prisma.event.findFirst({
      where: { title: ev.title },
    });

    const eventRecord =
      existing ??
      (await prisma.event.create({
        data: {
          title: ev.title,
          description: ev.description,
          category: ev.category,
          location: ev.location,
          city: ev.city,
          eventDate: ev.eventDate,
          capacity: ev.capacity,
          isOutdoor: ev.isOutdoor,
          imageUrl: ev.imageUrl,
          ownerId,
        },
      }));

    if (!existing) createdCount += 1;

    // Seed sample RSVPs so capacity bars & Event Detail attendee chips look lively
    const attendeeCount = Math.min(userIds.length, 2 + (i % 4));
    for (let j = 0; j < attendeeCount; j++) {
      const uid = userIds[(i + j) % userIds.length];
      const status = j === attendeeCount - 1 && i % 2 === 0 ? "INTERESTED" : "GOING";
      await prisma.rsvp.upsert({
        where: { userId_eventId: { userId: uid, eventId: eventRecord.id } },
        update: {},
        create: { userId: uid, eventId: eventRecord.id, status },
      });
    }
  }

  const totalEvents = await prisma.event.count();
  console.log(
    `Seed complete: created ${createdCount} new sample events (total in DB: ${totalEvents}).`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
