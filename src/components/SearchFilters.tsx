export function SearchFilters({
  action = "/ranking",
  defaults,
}: {
  action?: string;
  defaults?: {
    q?: string;
    store?: string;
    price?: string;
    sample?: string;
    sort?: string;
  };
}) {
  return (
    <form className="searchFilters" action={action} method="get">
      <input name="q" placeholder="作品名・クリエイター" defaultValue={defaults?.q ?? ""} />
      <select name="store" defaultValue={defaults?.store ?? ""}>
        <option value="">販売元すべて</option>
        <option value="fanza">FANZA</option>
        <option value="pcolle">Pcolle</option>
        <option value="fc2-content-market">FC2</option>
        <option value="myfans">MyFans</option>
      </select>
      <select name="price" defaultValue={defaults?.price ?? ""}>
        <option value="">価格帯すべて</option>
        <option value="500">500円以下</option>
        <option value="1000">1000円以下</option>
        <option value="3000">3000円以下</option>
      </select>
      <select name="sort" defaultValue={defaults?.sort ?? "score"}>
        <option value="score">人気順</option>
        <option value="new">新着順</option>
        <option value="price">価格が安い順</option>
      </select>
      <label>
        <input type="checkbox" name="sample" value="1" defaultChecked={defaults?.sample === "1"} />
        サンプルあり
      </label>
      <button className="primary" type="submit">絞り込む</button>
    </form>
  );
}
