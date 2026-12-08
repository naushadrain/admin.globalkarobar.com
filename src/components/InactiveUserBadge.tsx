import { ENDPOINT } from "../constant/endpoint";
import type { IUserResp } from "../interface/user.interface";
import useFetchData from "../services/query";

export default function InactiveUserBadge({ role, className }: { role: string; className: string }) {
  const { data } = useFetchData<IUserResp>(
    ENDPOINT.users,
    `${ENDPOINT.users}?role=${encodeURIComponent(role)}&isActive=false&page=1&limit=1&search=`,
    undefined,
    { refetchInterval: 30_000, refetchOnWindowFocus: true }
  );
  const count = data?.pagination?.total ?? 0;

  if (count <= 0) return null;

  return (
    <span className={`inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-xs font-semibold text-white ${className}`}>
      <span className="sr-only">Inactive users: </span>
      {count}
    </span>
  );
}
