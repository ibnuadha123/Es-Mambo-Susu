create policy "produk: baca yang pernah dipesan sendiri" on public.produk
  for select to authenticated using (exists (
    select 1
    from public.detail_pesanan d
    join public.pesanan p on p.id_pesanan = d.id_pesanan
    where d.id_produk = produk.id_produk
      and p.id_pengguna = auth.uid()
  ));
