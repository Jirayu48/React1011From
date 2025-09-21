import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const MemberSchema = z.object({
  prefix: z.enum(["นาย", "นาง", "นางสาว"]).refine(
    (val) => !!val,
    { message: "กรุณาเลือกคำนำหน้า" }
  ),
  firstName: z.string().trim().min(1, "กรุณากรอกชื่อ"),
  lastName: z.string().trim().min(1, "กรุณากรอกนามสกุล"),
  photo: z
    .any()
    .refine((file) => file && file.length === 1, "กรุณาอัพโหลดรูปถ่าย"),
  workHistory: z.string().trim().min(1, "กรุณากรอกประวัติการทำงาน"),
  achievements: z.string().trim().min(1, "กรุณากรอกผลงานที่ผ่านมา"),
  position: z.string().trim().min(1, "กรุณากรอกตำแหน่งรัฐมนตรี"),
  ministry: z.string().trim().min(1, "กรุณากรอกกระทรวง"),
  party: z.string().trim().min(1, "กรุณากรอกสังกัดพรรคการเมือง"),
});

type Member = z.infer<typeof MemberSchema>;

export default function MemberForm() {
  const [members, setMembers] = useState<Member[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<Member>({
    resolver: zodResolver(MemberSchema),
    defaultValues: {
      prefix: "นาย",
      firstName: "",
      lastName: "",
      workHistory: "",
      achievements: "",
      position: "",
      ministry: "",
      party: "",
    },
  });

  const onSubmit = (data: Member) => {
    // สร้าง URL สำหรับ preview รูป
    const file = data.photo[0];
    const photoURL = URL.createObjectURL(file);

    const memberWithPhoto = { ...data, photoURL } as Member & { photoURL: string };

    if (editIndex !== null) {
      const updated = [...members];
      updated[editIndex] = memberWithPhoto;
      setMembers(updated);
      setEditIndex(null);
    } else {
      setMembers([...members, memberWithPhoto]);
    }

    reset();
  };

  const handleEdit = (index: number) => {
    const m = members[index];
    setValue("prefix", m.prefix);
    setValue("firstName", m.firstName);
    setValue("lastName", m.lastName);
    setValue("workHistory", m.workHistory);
    setValue("achievements", m.achievements);
    setValue("position", m.position);
    setValue("ministry", m.ministry);
    setValue("party", m.party);
    setEditIndex(index);
  };

  const handleDelete = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow rounded-2xl mt-6">
      <h1 className="text-2xl font-bold mb-4 text-center">
        🏛️ ทำเนียบรายชื่อสมาชิกสภาผู้แทนราษฎร
      </h1>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 md:grid-cols-2"
        noValidate
      >
        <div>
          <label>คำนำหน้า</label>
          <select {...register("prefix")} className="border p-2 w-full rounded">
            <option value="นาย">นาย</option>
            <option value="นาง">นาง</option>
            <option value="นางสาว">นางสาว</option>
          </select>
          {errors.prefix && <p className="text-red-500">{errors.prefix.message}</p>}
        </div>

        <div>
          <label>ชื่อ</label>
          <input {...register("firstName")} className="border p-2 w-full rounded" />
          {errors.firstName && <p className="text-red-500">{errors.firstName.message}</p>}
        </div>

        <div>
          <label>นามสกุล</label>
          <input {...register("lastName")} className="border p-2 w-full rounded" />
          {errors.lastName && <p className="text-red-500">{errors.lastName.message}</p>}
        </div>

        <div>
          <label>รูปถ่าย 2 นิ้ว</label>
          <input type="file" accept="image/*" {...register("photo")} className="border p-2 w-full rounded" />
          {errors.photo && <p className="text-red-500">{errors.photo.message as string}</p>}
        </div>

        <div className="md:col-span-2">
          <label>ประวัติการทำงาน</label>
          <textarea {...register("workHistory")} className="border p-2 w-full rounded" />
          {errors.workHistory && <p className="text-red-500">{errors.workHistory.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label>ผลงานที่ผ่านมา</label>
          <textarea {...register("achievements")} className="border p-2 w-full rounded" />
          {errors.achievements && <p className="text-red-500">{errors.achievements.message}</p>}
        </div>

        <div>
          <label>ตำแหน่งรัฐมนตรี</label>
          <input {...register("position")} className="border p-2 w-full rounded" />
          {errors.position && <p className="text-red-500">{errors.position.message}</p>}
        </div>

        <div>
          <label>กระทรวง</label>
          <input {...register("ministry")} className="border p-2 w-full rounded" />
          {errors.ministry && <p className="text-red-500">{errors.ministry.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label>สังกัดพรรคการเมือง</label>
          <input {...register("party")} className="border p-2 w-full rounded" />
          {errors.party && <p className="text-red-500">{errors.party.message}</p>}
        </div>

        <button
          type="submit"
          className="md:col-span-2 bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          {editIndex !== null ? "บันทึกการแก้ไข" : "เพิ่มสมาชิก"}
        </button>
      </form>

      {/* Table */}
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-2">📋 รายชื่อสมาชิก</h2>
        {members.length === 0 ? (
          <p className="text-gray-500">ยังไม่มีข้อมูล</p>
        ) : (
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-200">
                <th className="border p-2">รูป</th>
                <th className="border p-2">ชื่อ-นามสกุล</th>
                <th className="border p-2">ตำแหน่ง</th>
                <th className="border p-2">กระทรวง</th>
                <th className="border p-2">พรรค</th>
                <th className="border p-2">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m, idx) => (
                <tr key={idx}>
                  <td className="border p-2 text-center">
                  {("photoURL" in m ? (m as any).photoURL : null) && (
                  <img src={(m as any).photoURL} alt="รูปสมาชิก" className="w-16 h-20 object-cover mx-auto rounded" />
                  )}
                  </td>
                  <td className="border p-2">{m.prefix} {m.firstName} {m.lastName}</td>
                  <td className="border p-2">{m.position}</td>
                  <td className="border p-2">{m.ministry}</td>
                  <td className="border p-2">{m.party}</td>
                  <td className="border p-2 space-x-2">
                    <button
                      onClick={() => handleEdit(idx)}
                      className="bg-yellow-400 px-2 py-1 rounded hover:bg-yellow-500"
                    >
                      แก้ไข
                    </button>
                    <button
                      onClick={() => handleDelete(idx)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
