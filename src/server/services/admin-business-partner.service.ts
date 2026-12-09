import { prisma } from "@/server/lib/prisma";

export async function listAdminBusinessPartners() {
  const profiles = await prisma.businessProfile.findMany({
    where: {
      user: {
        is: {
          role: { in: ["VENDOR", "PARTNER"] },
          isActive: true,
        },
      },
      packages: { some: {} },
    },
    select: {
      id: true,
      businessName: true,
      businessCategory: true,
      customCategory: true,
      city: true,
      verificationStatus: true,
      user: {
        select: {
          username: true,
          role: true,
        },
      },
      packages: {
        select: { name: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: [{ businessName: "asc" }, { id: "asc" }],
  });

  return profiles.flatMap((profile) => {
    const role = profile.user.role;
    if (role !== "VENDOR" && role !== "PARTNER") return [];

    return [{
      id: profile.id,
      businessName: profile.businessName,
      username: profile.user.username,
      role,
      category:
        profile.businessCategory === "Lainnya" && profile.customCategory
          ? profile.customCategory
          : profile.businessCategory,
      city: profile.city,
      verificationStatus: profile.verificationStatus,
      products: profile.packages.map((product) => product.name),
    }];
  });
}
