import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

export default function useSearch({ initialValue = {}, action, convertParams }) {
  const dispatch = useDispatch();
  const [valueSearch, setValueSearch] = useState(initialValue);

  const [state, setSate] = useState({
    data: [],
    pagination: {},
    loading: false
  })

  const handleSetSearchValue = useCallback(
    (value) => {
      setValueSearch({
        ...valueSearch,
        ...value
      });
    },
    [valueSearch]
  );

  const handleSearch = useCallback(() => {
    setSate({ ...state, loading: true })
    const params = convertParams ? convertParams(valueSearch) : {
      ...valueSearch,
    };
    dispatch(action(params)).then(res => {
      const data = res.value.data.data
      const pagination = res.value.data.pagination
      setSate({ data, pagination, loading: false })

    }).catch(err => {
      setSate({ ...state, loading: false })

    });
  }, [valueSearch, action, convertParams]);

  useEffect(() => {
    handleSearch();
  }, [valueSearch]);

  return {
    data: state.data,
    pagination: state.pagination,
    isLoading: state.loading,
    valueSearch,
    handleSetSearchValue,
    handleSearch
  };
}
