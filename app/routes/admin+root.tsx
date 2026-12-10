import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { getSupabaseBrowserClient } from "~/lib/supabase/client";

export default function Index() {
  const navigate = useNavigate();

  const signout = async () => {
    const client = getSupabaseBrowserClient();
    client.auth.signOut({
      scope: "local",
    });
    navigate('/');
    return;
  };

  return (
    <>
      <span>Authenticated Setup</span>
      <br />
      <Button onClick={() => signout()}>Sign Out</Button>
    </>
  );
}
