import { useState } from "react";
import { RotateCcw, Camera } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { useUI } from "../../context/UIContext.jsx";
import {
  Avatar,
  Button,
  Card,
  cx,
  Field,
  Input,
  StatusBadge,
} from "../../components/ui.jsx";
import { CustomSelect } from "../../components/Pickers.jsx";
import { ROLE_LABEL, validators } from "../../utils/format.js";
import { fileToDataUrl } from "../../utils/image.js";

export default function Profile() {
  const { user, updateUser, clearLocalData } = useApp();
  const { toast, confirm } = useUI();
  const [f, setF] = useState({
    name: user.name,
    phone: user.phone || "",
    address: user.address || "",
    gender: user.gender || "",
    vType: user.vehicleType || "",
    vReg: user.vehicleReg || "",
    vCap: user.vehicleCapacity || "",
  });
  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const vstatus = user.verification?.status || "Not_Submitted";
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value });
  const save = async (ev) => {
    ev.preventDefault();
    const x = {};
    if (f.name.trim().length < 3) x.name = "Enter your full name.";
    if (!validators.phone(f.phone))
      x.phone = "Use a Pakistani mobile number, e.g. 0300-1234567.";
    setE(x);
    if (Object.keys(x).length) return;
    const patch = {
      name: f.name.trim(),
      phone: f.phone.trim(),
      address: f.address.trim(),
      gender: f.gender,
    };
    if (user.role === "driver") {
      patch.vehicleType = f.vType;
      patch.vehicleReg = f.vReg;
      patch.vehicleCapacity = f.vCap;
    }
    setBusy(true);
    try {
      await updateUser(user.id, patch);
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update profile.");
    } finally {
      setBusy(false);
    }
  };
  const pickPhoto = async (ev) => {
    const file = ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await fileToDataUrl(file, 256);
      await updateUser(user.id, { profileImage: dataUrl });
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(error.message || error.response?.data?.message || "Could not update your photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removePhoto = async () => {
    setUploadingPhoto(true);
    try {
      await updateUser(user.id, { profileImage: null });
      toast.info("Profile photo removed.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove your photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const reset = async () => {
    if (
      await confirm({
        title: "Log out and clear data on this device?",
        message:
          "Your account and bookings stay saved on our server. This clears any saved draft booking and inventory list on this browser, and logs you out.",
        danger: true,
        confirmLabel: "Log out",
      })
    )
      clearLocalData();
  };
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Avatar src={user.profileImage} name={user.name} size={64} />
          <label
            className={cx(
              "absolute -bottom-1 -right-1 grid h-7 w-7 cursor-pointer place-items-center rounded-full border-2 border-paper bg-brand text-white shadow",
              uploadingPhoto && "pointer-events-none opacity-60",
            )}
            title={user.profileImage ? "Change photo" : "Add photo"}
          >
            <Camera size={14} />
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={pickPhoto}
              disabled={uploadingPhoto}
            />
          </label>
        </div>
        <div>
          <h1 className="text-2xl font-extrabold">{user.name}</h1>
          <p className="text-sm text-muted">
            {ROLE_LABEL[user.role]} · {user.email}
          </p>
          {user.role !== "customer" && user.role !== "admin" && (
            <StatusBadge status={vstatus.replace("_", " ")} />
          )}
          {user.profileImage && (
            <button
              type="button"
              onClick={removePhoto}
              disabled={uploadingPhoto}
              className="mt-1 block text-xs text-muted underline hover:text-ink"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>
      <Card>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Field label="Full name" error={e.name}>
            <Input value={f.name} onChange={set("name")} />
          </Field>
          <Field label="Mobile number" error={e.phone}>
            <Input value={f.phone} onChange={set("phone")} />
          </Field>
          <Field label="Email" hint="Email cannot be changed">
            <Input value={user.email} disabled />
          </Field>
          <Field label="Gender">
            <CustomSelect
              value={f.gender}
              onChange={(v) => setF({ ...f, gender: v })}
              options={[
                { value: "", label: "Prefer not to say" },
                { value: "female", label: "Female" },
                { value: "male", label: "Male" },
              ]}
            />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <Input value={f.address} onChange={set("address")} />
          </Field>
          {user.role === "driver" && (
            <>
              <Field label="Vehicle type">
                <CustomSelect
                  value={f.vType}
                  onChange={(v) => setF({ ...f, vType: v })}
                  placeholder="Select vehicle type"
                  options={["Suzuki Pickup", "Mazda", "Shehzore", "Truck"]}
                />
              </Field>
              <Field label="Registration">
                <Input value={f.vReg} onChange={set("vReg")} />
              </Field>
              <Field label="Capacity">
                <Input
                  value={f.vCap}
                  onChange={set("vCap")}
                  placeholder="e.g. 800 kg"
                />
              </Field>
            </>
          )}
          <div className="sm:col-span-2">
            {user.role === "admin" ? (
              <p className="text-sm text-muted">
                Staff accounts are managed by the founders and cannot be edited
                here.
              </p>
            ) : (
              <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save changes"}</Button>
            )}
          </div>
        </form>
      </Card>
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-extrabold">This device</p>
          <p className="text-sm text-muted">
            Your account and bookings are saved on our server. This only
            clears a saved draft or inventory list left on this browser.
          </p>
        </div>
        <Button variant="outline" icon={RotateCcw} onClick={reset}>
          Log out
        </Button>
      </Card>
    </div>
  );
}
