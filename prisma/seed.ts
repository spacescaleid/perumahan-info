import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const db = new PrismaClient()

async function main() {
  console.log("🌱 Mulai seeding...")

  await db.listing.deleteMany()
  await db.user.deleteMany()
  console.log("✅ Data lama dihapus")

  const password = await bcrypt.hash("password123", 10)

  const [user1, user2, user3] = await Promise.all([
    db.user.create({
      data: {
        nama: "Pak Ahmad",
        email: "ahmad@demo.com",
        password,
        whatsapp: "081234567890",
      },
    }),
    db.user.create({
      data: {
        nama: "Bu Sari",
        email: "sari@demo.com",
        password,
        whatsapp: "081298765432",
      },
    }),
    db.user.create({
      data: {
        nama: "Developer Green Valley",
        email: "hendra@demo.com",
        password,
        whatsapp: "081211112222",
      },
    }),
  ])
  console.log("✅ 3 user dibuat")

  const listings = [
    {
      judul: "Rumah 2 Lantai Modern di Cibubur, Depok",
      harga: BigInt(1_250_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "Jawa Barat",
      kota: "Depok",
      kecamatan: "Cimanggis",
      alamat: "Jl. Alternatif Cibubur Blok C-12",
      luasTanah: 120,
      luasBangunan: 200,
      kamarTidur: 4,
      kamarMandi: 3,
      garasi: 1,
      kondisi: "BARU",
      sertifikat: "SHM (Sertifikat Hak Milik)",
      tahunDibangun: 2024,
      tipeIklan: "PREMIUM",
      userId: user3.id,
      foto: [
        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200",
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1200",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200",
      ],
    },
    {
      judul: "Perumahan Green Valley Tipe Orchid, Cikarang",
      harga: BigInt(850_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "Jawa Barat",
      kota: "Cikarang",
      alamat: "Perumahan Green Valley Blok A-25",
      luasTanah: 90,
      luasBangunan: 120,
      kamarTidur: 3,
      kamarMandi: 2,
      garasi: 1,
      kondisi: "BARU",
      sertifikat: "HGB (Hak Guna Bangunan)",
      tahunDibangun: 2024,
      tipeIklan: "PREMIUM",
      userId: user3.id,
      foto: [
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200",
      ],
    },
    {
      judul: "Rumah Minimalis Siap Huni Bandung Utara",
      harga: BigInt(650_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "Jawa Barat",
      kota: "Bandung",
      alamat: "Jl. Setiabudi No. 45",
      luasTanah: 72,
      luasBangunan: 90,
      kamarTidur: 3,
      kamarMandi: 2,
      kondisi: "BEKAS",
      tipeIklan: "MENENGAH",
      userId: user1.id,
      foto: [
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200",
      ],
    },
    {
      judul: "Apartemen Studio Full Furnished Kelapa Gading",
      harga: BigInt(6_500_000),
      tipeTransaksi: "DISEWA",
      tipeProperti: "APARTEMEN",
      provinsi: "DKI Jakarta",
      kota: "Jakarta Utara",
      alamat: "Apartemen Grand Kelapa Gading Lt. 15",
      luasTanah: 25,
      luasBangunan: 25,
      kamarTidur: 1,
      kamarMandi: 1,
      tipeIklan: "MENENGAH",
      userId: user1.id,
      foto: [
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200",
      ],
    },
    {
      judul: "Rumah Cluster Nyaman Serpong Tangerang Selatan",
      harga: BigInt(780_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "Banten",
      kota: "Tangerang Selatan",
      alamat: "Cluster Serpong Elok Blok B-8",
      luasTanah: 84,
      luasBangunan: 100,
      kamarTidur: 3,
      kamarMandi: 2,
      kondisi: "BARU",
      tipeIklan: "MENENGAH",
      userId: user2.id,
      foto: [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200",
      ],
    },
    {
      judul: "Rumah Subsidi Type 45/90 Karawang",
      harga: BigInt(168_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "Jawa Barat",
      kota: "Karawang",
      alamat: "Perumahan Subsidi Karawang Timur",
      luasTanah: 90,
      luasBangunan: 45,
      kamarTidur: 2,
      kamarMandi: 1,
      kondisi: "BARU",
      tipeIklan: "GRATIS",
      userId: user2.id,
      foto: [
        "https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=1200",
      ],
    },
    {
      judul: "Ruko 3 Lantai Jalan Raya Bekasi",
      harga: BigInt(2_500_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUKO",
      provinsi: "Jawa Barat",
      kota: "Bekasi",
      alamat: "Jl. Raya Bekasi Km 25",
      luasTanah: 100,
      luasBangunan: 240,
      kamarMandi: 2,
      tipeIklan: "GRATIS",
      userId: user1.id,
      foto: [
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200",
      ],
    },
    {
      judul: "Rumah 2 Kamar Cocok Keluarga Baru Bekasi Timur",
      harga: BigInt(420_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "Jawa Barat",
      kota: "Bekasi",
      alamat: "Perumahan Harapan Indah Blok D-12",
      luasTanah: 60,
      luasBangunan: 60,
      kamarTidur: 2,
      kamarMandi: 1,
      kondisi: "BEKAS",
      tipeIklan: "GRATIS",
      userId: user2.id,
      foto: [
        "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1200",
      ],
    },
    {
      judul: "Rumah Elegan Kawasan Menteng Jakpus",
      harga: BigInt(8_500_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "DKI Jakarta",
      kota: "Jakarta Pusat",
      alamat: "Jl. Menteng Raya No. 88",
      luasTanah: 200,
      luasBangunan: 300,
      kamarTidur: 5,
      kamarMandi: 4,
      garasi: 2,
      kondisi: "BEKAS",
      tipeIklan: "GRATIS",
      userId: user1.id,
      foto: [
        "https://images.unsplash.com/photo-1600566753086-00f18fe6ba69?w=1200",
      ],
    },
    {
      judul: "Rumah Dijual Cepat BU Jogja Kota",
      harga: BigInt(550_000_000),
      tipeTransaksi: "DIJUAL",
      tipeProperti: "RUMAH",
      provinsi: "DI Yogyakarta",
      kota: "Yogyakarta",
      alamat: "Jl. Malioboro Gang Sosro",
      luasTanah: 80,
      luasBangunan: 65,
      kamarTidur: 2,
      kamarMandi: 1,
      kondisi: "BEKAS",
      tipeIklan: "GRATIS",
      userId: user2.id,
      foto: [
        "https://images.unsplash.com/photo-1580216643062-cf460548a66a?w=1200",
      ],
    },
  ]

  const deskripsiDefault = `Rumah nyaman, siap huni, dan bebas banjir. Lokasi sangat strategis dekat dengan berbagai fasilitas umum seperti sekolah, rumah sakit, pusat perbelanjaan, dan akses tol.

Fasilitas lengkap sudah termasuk air PDAM, listrik, dan jaringan internet fiber. Sertifikat sudah pecah dan siap balik nama. Bisa KPR bank dengan berbagai pilihan tenor.

Nego halus untuk penawar serius. Segera hubungi kami untuk survey lokasi.`

  for (let i = 0; i < listings.length; i++) {
    const l = listings[i]
    const slug =
      l.judul
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim() +
      "-" +
      String(i + 1).padStart(3, "0")

    const expiredAt = new Date()
    expiredAt.setDate(expiredAt.getDate() + 30)

    await db.listing.create({
      data: {
        ...l,
        slug,
        deskripsi: deskripsiDefault,
        foto: JSON.stringify(l.foto),
        status: "AKTIF",
        expiredAt,
      },
    })
  }

  console.log(`✅ ${listings.length} listing dibuat`)
  console.log("")
  console.log("🎉 Seeding selesai!")
  console.log("")
  console.log("Login demo:")
  console.log("  Email    : ahmad@demo.com | sari@demo.com | hendra@demo.com")
  console.log("  Password : password123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })