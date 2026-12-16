import { useState } from "react";
import { RotateCcw, Camera, Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { useUI } from "../../context/UIContext.jsx";
import {
  Avatar,
  Button,
  Card,
  cx,
  Field,
  Input,
  Modal,
  StatusBadge,
} from "../../components/ui.jsx";
import { CustomSelect } from "../../components/Pickers.jsx";
import { ROLE_LABEL, validators } from "../../utils/format.js";
import { fileToDataUrl } from "../../utils/image.js";

export default function Profile() {
  const { user, updateUser, clearLocalData, deleteAccount } = useApp();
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
  const [deleting, setDeleting] = useState(null); // null = closed, otherwise { password, error }
  const vstatus = user.verification?.status || "Not_Submitted";
  // a verified partner's gender is fixed (women-only jobs depend on it); the server enforces this too
  const genderLocked = (user.role === "worker" || user.role === "driver") && vstatus === "Verified";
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
    };
    if (!genderLocked) patch.gender = f.gender;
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

  const confirmDelete = async (ev) => {
    ev.preventDefault();
    if (!deleting.password) return setDeleting({ ...deleting, error: "Enter your password to confirm." });
    setBusy(true);
    try {
      await deleteAccount(deleting.password);
      clearLocalData(); // clears this browser and returns to the home page
    } catch (error) {
      setDeleting({
        ...deleting,
        error: error.response?.data?.message || "Could not delete your account. Please try again.",
      });
      setBusy(false);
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
          <Field label="Gender" hint={genderLocked ? "Fixed after verification. Contact support if it is wrong." : undefined}>
            <CustomSelect
              value={f.gender}
              disabled={genderLocked}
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
      {user.role !== "admin" && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border border-red-200 dark:border-red-900/40">
          <div className="max-w-xl">
            <p className="font-extrabold">Delete my account</p>
            <p className="text-sm text-muted">
              Permanently removes your name, phone, address, photo
              {user.role !== "customer" ? ", ID documents" : ""} and saved
              addresses. Finished bookings stay in our records without your
              details. You can't delete while you have bookings or jobs in
              progress.
            </p>
          </div>
          <Button variant="outline" icon={Trash2} onClick={() => setDeleting({ password: "", error: "" })}>
            Delete account
          </Button>
        </Card>
      )}

      <Modal
        open={!!deleting}
        onClose={() => !busy && setDeleting(null)}
        title="Delete your account?"
      >
        {deleting && (
          <form onSubmit={confirmDelete} className="grid gap-4">
            <p className="text-sm text-muted">
              This cannot be undone. You will be logged out and won't be able to
              sign in again with this account. Enter your password to confirm.
            </p>
            <Field label="Password" error={deleting.error}>
              <Input
                type="password"
                autoComplete="current-password"
                value={deleting.password}
                onChange={(ev) => setDeleting({ ...deleting, password: ev.target.value, error: "" })}
              />
            </Field>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setDeleting(null)}>
                Keep my account
              </Button>
              <Button type="submit" size="sm" variant="danger" disabled={busy}>
                {busy ? "Deleting..." : "Delete permanently"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
