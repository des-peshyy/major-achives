import Link from "next/link";

type FilterOptions = {
  colors: string[];
  sizes: number[];
};

export function Filters({ options }: { options: FilterOptions }) {
  return (
    <form action="/" method="get" className="filter-bar" aria-label="Filter shoes">
      <label>
        <span>For</span>
        <select name="gender" defaultValue="">
          <option value="">All kids</option>
          <option value="BOYS">Boys</option>
          <option value="GIRLS">Girls</option>
        </select>
      </label>
      <label>
        <span>Colour</span>
        <select name="color" defaultValue="">
          <option value="">All colours</option>
          {options.colors.map((color) => <option key={color} value={color}>{color}</option>)}
        </select>
      </label>
      <label>
        <span>Fastening</span>
        <select name="fastening" defaultValue="">
          <option value="">Any style</option>
          <option value="VELCRO">Velcro</option>
          <option value="LACE">Lace-up</option>
          <option value="BUCKLE">Buckle</option>
        </select>
      </label>
      <label>
        <span>Size</span>
        <select name="size" defaultValue="">
          <option value="">Any size</option>
          {options.sizes.map((size) => <option key={size} value={size}>EU {size}</option>)}
        </select>
      </label>
      <button type="submit" className="filter-submit">Filter shoes</button>
      <Link href="/" className="filter-reset">Clear</Link>
    </form>
  );
}
