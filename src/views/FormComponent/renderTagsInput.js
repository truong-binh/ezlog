import React from 'react';
import TagsInput from 'views/CustomInput/TagsInput';

class renderTagsInput extends React.PureComponent {
  render() {
    const { meta } = this.props;
    return (
      <div>
        <TagsInput {...this.props}></TagsInput>
        {meta?.touched && meta?.error && <span style={{ color: 'red' }}>{meta?.error?.message}</span>}
      </div>
    );
  }
}
export default renderTagsInput;
