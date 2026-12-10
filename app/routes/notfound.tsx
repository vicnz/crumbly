import { IconListSearch } from "@tabler/icons-react";
import { useDeferredValue, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyTitle,
} from "~/components/ui/empty";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "~/components/ui/input-group";
import { Kbd } from "~/components/ui/kbd";

export default function PageNotFound() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const search_query = useDeferredValue(search);

  const onSearch = async (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      navigate(search_query);
    }
  };

  return (
    <div className="h-screen w-screen grid place-items-center">
      <Empty>
        <EmptyHeader>
          <EmptyTitle className="text-2xl">404 - Not Found</EmptyTitle>
          <EmptyDescription>
            The page you&apos;re looking for doesn&apos;t exist. Try searching
            for what you need below.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <InputGroup className="sm:w-3/4">
            <InputGroupInput
              placeholder="Try entering a url..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={onSearch as any}
            />
            <InputGroupAddon>
              <IconListSearch />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <Kbd>/</Kbd>
            </InputGroupAddon>
          </InputGroup>
          <EmptyDescription>
            Go back? <Link to="/">Home</Link>
          </EmptyDescription>
        </EmptyContent>
      </Empty>
    </div>
  );
}
